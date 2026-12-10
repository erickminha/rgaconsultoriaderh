const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { readFileSync } = require('node:fs');
const { chromium } = require('playwright');

const home = process.env.RGA_TEST_URL || 'http://127.0.0.1:3000/';
const tailwind = readFileSync(process.env.RGA_TAILWIND_FILE);
const base = execFileSync('git', ['show', '15becdbfbbf471f815ba2c031ef184ce168ee5ac:index.html']);
const openSheet = 'https://opensheet.elk.sh/1n_HcXTihF3XmB9Hjvz6qT-b89adjTqaFidksHzgleR0/site';
const forms = 'https://docs.google.com/forms/d/e/1FAIpQLSf7QR3UMlsnj3kpwwsyOv9-53mWzAn8w-dKWOsIIj3qi5-XYQ/viewform?usp=dialog';
const whatsappMessage = 'Olá! Gostaria de conhecer as soluções da RGA para minha empresa. Podemos conversar sobre nossas necessidades de RH?';
const fixture = [{
    SITE: ' ok ',
    Cliente: '<img src=x onerror="window.rgaInjected=1">',
    Cargo: 'Analista de testes',
    Local: '   ',
}, { SITE: 'NÃO', Cargo: 'Vaga interna' }, null];

async function run() {
    const browser = await chromium.launch({ executablePath: process.env.RGA_CHROMIUM });
    try {
        async function setup(options = {}, response = { json: fixture }, useBase = false) {
            const context = await browser.newContext({ reducedMotion: 'reduce', ...options });
            const calls = { jobs: 0, forms: 0, whatsapp: 0, writes: 0 };
            await context.route('**/*', async (route) => {
                const url = route.request().url();
                if (route.request().method() !== 'GET') {
                    calls.writes++;
                    return route.abort();
                }
                if (new URL(url).origin === new URL(home).origin) {
                    if (useBase && url === home) return route.fulfill({ contentType: 'text/html', body: base });
                    return route.continue();
                }
                if (url === 'https://cdn.tailwindcss.com/') return route.fulfill({ contentType: 'application/javascript', body: tailwind });
                if (url === openSheet) {
                    calls.jobs++;
                    return typeof response === 'function' ? response(route) : route.fulfill(response);
                }
                if (url === forms) calls.forms++;
                if (url.startsWith('https://wa.me/5521978977392?')) calls.whatsapp++;
                return route.fulfill({ body: '' });
            });
            const page = await context.newPage();
            const errors = [];
            page.on('pageerror', (error) => errors.push(error.message));
            return { context, page, calls, errors };
        }

        async function verifyLayout(page, baseScrollWidth) {
            const layout = await page.evaluate(() => ({
                width: document.documentElement.clientWidth,
                scrollWidth: document.documentElement.scrollWidth,
                nav: document.querySelector('header nav').getBoundingClientRect().bottom,
                contentRight: Math.max(...Array.from(
                    document.querySelectorAll('header nav a, #menuBtn, #anuncios :is(a, button, table), .contact-channel'),
                    (element) => element.getBoundingClientRect().right,
                )),
            }));
            assert.ok(layout.scrollWidth <= baseScrollWidth, JSON.stringify(layout));
            assert.ok(layout.contentRight <= layout.width, JSON.stringify(layout));
            assert.ok(layout.nav <= 80, JSON.stringify(layout));
        }

        async function sectionOrder(page) {
            return page.locator('main section[id]').evaluateAll((sections) => sections.map(({ id }) => id));
        }

        {
            const { context, page, calls } = await setup({}, { json: fixture.slice(0, 2) }, true);
            await page.goto(home);
            await page.getByText('Analista de testes').waitFor();
            const sections = await sectionOrder(page);
            assert.ok(sections.indexOf('anuncios') < sections.indexOf('contato'));
            assert.equal(calls.jobs, 1);
            console.log('Base: vagas antes do contato; 1 consulta OpenSheet na abertura da home.');
            await context.close();
        }

        for (const width of [320, 360, 390, 768, 1024, 1440]) {
            const mobileMenu = width < 1024;
            const options = { viewport: { width, height: 850 }, hasTouch: mobileMenu };
            const baseline = await setup(options, { json: [] }, true);
            await baseline.page.goto(home);
            await baseline.page.getByText('Nenhuma vaga aberta no momento.').waitFor({ state: 'attached' });
            const baseScrollWidth = await baseline.page.evaluate(() => document.documentElement.scrollWidth);
            await baseline.context.close();
            const { context, page, calls, errors } = await setup(options);
            assert.equal((await page.goto(home)).status(), 200);
            await page.locator('#floatingWhatsapp').waitFor();
            await verifyLayout(page, baseScrollWidth);
            assert.equal(calls.jobs, 0);
            const sections = await sectionOrder(page);
            assert.ok(sections.indexOf('contato') < sections.indexOf('anuncios'));

            const floating = page.locator('#floatingWhatsapp');
            assert.ok((await floating.boundingBox()).height >= 44);
            assert.equal(await floating.evaluate((el) => getComputedStyle(el).backgroundColor), 'rgb(22, 101, 52)');
            const floatLink = new URL(await floating.getAttribute('href'));
            assert.equal(floatLink.pathname, '/5521978977392');
            assert.equal(floatLink.searchParams.get('text'), whatsappMessage);

            if (width === 1440) {
                const popup = context.waitForEvent('page');
                await floating.focus();
                await page.keyboard.press('Enter');
                await (await popup).waitForLoadState();
                assert.equal(calls.whatsapp, 1);
            }
            await page.keyboard.press('Tab');
            if (width !== 1440) {
                assert.equal(await page.locator(':focus').getAttribute('href'), '#main-content');
                await page.keyboard.press('Enter');
                assert.equal(new URL(page.url()).hash, '#main-content');
                await page.goBack();
            }
            const menu = page.locator('#menuBtn');
            if (mobileMenu) {
                await menu.focus();
                await page.keyboard.press('Enter');
                assert.equal(await menu.getAttribute('aria-expanded'), 'true');
                await page.keyboard.press('Tab');
                assert.equal(await page.locator(':focus').getAttribute('href'), '#inicio');
                await page.keyboard.press('Escape');
                assert.equal(await menu.getAttribute('aria-expanded'), 'false');
                assert.equal(await page.locator(':focus').getAttribute('id'), 'menuBtn');
                await menu.tap();
            } else {
                assert.equal(await menu.isVisible(), false);
            }

            const business = page.locator('header').getByRole('link', { name: 'Fale com um consultor' });
            if (mobileMenu) await business.tap();
            else await business.click();
            assert.equal(new URL(page.url()).hash, '#contato');
            assert.equal(await menu.getAttribute('aria-expanded'), 'false');
            await floating.waitFor({ state: 'hidden' });
            assert.equal(calls.jobs, 0);
            const contact = await page.locator('#contato').boundingBox();
            assert.equal(Math.round(contact.y), 80);
            assert.equal(await page.locator('#contato a[href^="tel:"]').getAttribute('href'), 'tel:+5521978977392');
            assert.equal(await page.locator('#contato a[href^="https://wa.me/"]').getAttribute('href'), floatLink.href);
            assert.equal(await page.locator('#contactForm').getAttribute('action'), 'https://formspree.io/f/mnngbjkg');
            assert.equal(await page.locator('#contactForm').getAttribute('method'), 'POST');

            if (mobileMenu) await menu.tap();
            const candidate = page.locator('header').getByRole('link', { name: 'Estou procurando emprego' });
            if (mobileMenu) await candidate.tap();
            else await candidate.click();
            assert.equal(new URL(page.url()).hash, '#anuncios');
            await page.getByText('Analista de testes').waitFor();
            assert.equal(calls.jobs, 1);
            assert.equal(await page.locator('#anuncios-container tbody tr').count(), 1);
            assert.equal(await page.locator('#anuncios-container img').count(), 0);
            assert.match(await page.locator('#anuncios-container').innerText(), /<img src=x.*Local a confirmar/s);
            assert.equal(await page.evaluate(() => window.rgaInjected), undefined);
            assert.equal(await page.getByRole('link', { name: 'Candidate-se' }).getAttribute('href'), forms);
            await verifyLayout(page, baseScrollWidth);

            await page.goBack();
            assert.equal(new URL(page.url()).hash, '#contato');
            await floating.waitFor({ state: 'hidden' });
            await page.locator('footer').evaluate((footer) => footer.scrollIntoView({ block: 'end' }));
            await floating.waitFor({ state: 'hidden' });
            await page.evaluate(() => window.scrollTo(0, 0));
            await floating.waitFor();
            assert.equal(calls.writes, 0);
            assert.deepEqual(errors, []);
            console.log(`${width}px: menu, fragmento, contato, voltar, flutuante e vagas OK; largura base ${baseScrollWidth}px sem regressão.`);
            await context.close();
        }

        for (const [label, response, expected] of [
            ['vazio', { json: [] }, 'Nenhuma vaga aberta'],
            ['HTTP 500', { status: 500 }, 'Não foi possível carregar as vagas'],
            ['resposta inválida', { json: { SITE: 'OK' } }, 'Não foi possível carregar as vagas'],
        ]) {
            const { context, page, calls, errors } = await setup({}, response);
            await page.goto(home + '#anuncios');
            await page.locator('#vagas-status').filter({ hasText: expected }).waitFor();
            assert.equal(calls.jobs, 1);
            assert.equal(await page.locator('#anuncios a[href^="https://wa.me/"]').count(), 0);
            const popup = context.waitForEvent('page');
            await page.locator('#candidatura').click();
            await (await popup).waitForLoadState();
            assert.equal(calls.forms, 1);
            await page.locator('#atualizar-vagas').click();
            await page.locator('#vagas-status').filter({ hasText: expected }).waitFor();
            assert.equal(calls.jobs, 2);
            await page.evaluate(() => window.scrollTo(0, 0));
            await page.locator('#floatingWhatsapp').waitFor();
            assert.equal(calls.writes, 0);
            assert.deepEqual(errors, []);
            console.log(`${label}: #anuncios direto, candidatura, nova consulta e WhatsApp na home OK.`);
            await context.close();
        }

        {
            const { context, page, calls, errors } = await setup({}, async (route) => {
                await new Promise((resolve) => setTimeout(resolve, 10500));
                await route.fulfill({ json: fixture }).catch(() => {});
            });
            await page.goto(home + '#anuncios');
            await page.getByText('Carregando vagas…').waitFor();
            await page.locator('#atualizar-vagas').evaluate((button) => button.click());
            await page.getByRole('button', { name: 'Tentar novamente' }).waitFor({ timeout: 12000 });
            assert.equal(calls.jobs, 1);
            assert.equal(await page.locator('#candidatura').getAttribute('href'), forms);
            assert.deepEqual(errors, []);
            console.log('Timeout real de 10 s: guarda de concorrência, fallback e opção de retry OK.');
            await context.close();
        }

        {
            const { context, page, calls, errors } = await setup();
            await page.addInitScript(() => delete window.IntersectionObserver);
            await page.goto(home + '#anuncios');
            assert.equal(calls.jobs, 0);
            await page.locator('#atualizar-vagas').click();
            await page.getByText('Analista de testes').waitFor();
            assert.equal(calls.jobs, 1);
            await page.locator('#floatingWhatsapp').waitFor({ state: 'hidden' });
            await page.evaluate(() => window.scrollTo(0, 0));
            await page.locator('#floatingWhatsapp').waitFor();
            assert.deepEqual(errors, ['IntersectionObserver is not defined']);
            console.log('Sem IntersectionObserver: consulta manual e flutuante funcionam; erro preexistente no script de animações.');
            await context.close();
        }

        {
            const { context, page, calls } = await setup({ javaScriptEnabled: false });
            await page.goto(home + '#anuncios');
            assert.equal(calls.jobs, 0);
            assert.equal(await page.locator('#candidatura').getAttribute('href'), forms);
            assert.equal(await page.locator('#contato a[href^="https://wa.me/"]').count(), 1);
            assert.equal(await page.locator('#atualizar-vagas').isVisible(), false);
            console.log('Sem JavaScript: links de candidatura e WhatsApp comercial disponíveis.');
            await context.close();
        }
    } finally {
        await browser.close();
    }
}

run().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
