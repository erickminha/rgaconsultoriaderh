const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');
const { chromium } = require('playwright');

const home = process.env.EPICO03_URL || 'http://127.0.0.1:3000/';
const endpoint = 'https://formspree.io/f/mnngbjkg';
const whatsapp = 'https://wa.me/5521978977392';
const label = 'Solicitar atendimento empresarial';
const tailwind = readFileSync(process.env.EPICO03_TAILWIND, 'utf8');

const turnstileMock = `
    window.mockWidgets = [];
    window.turnstile = {
        render(container, options) {
            const node = document.createElement('iframe');
            node.title = 'Verificação simulada';
            node.width = options.size === 'compact' ? '150' : '300';
            node.height = '140';
            container.append(node);
            if (options['response-field'] !== false) {
                const autoResponse = document.createElement('input');
                autoResponse.name = 'cf-turnstile-response';
                container.append(autoResponse);
            }
            return mockWidgets.push({ options, container }) - 1;
        },
        remove(id) {
            mockWidgets[id].removed = true;
            mockWidgets[id].container.replaceChildren();
        }
    };
`;

async function setup(t, { width = 390, captchaDown = false, jobsDown = false, useClock = false } = {}) {
    const browser = await chromium.launch({
        executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
        args: ['--no-sandbox']
    });
    t.after(() => browser.close());
    const page = await browser.newPage({ viewport: { width, height: 844 }, serviceWorkers: 'block' });
    page.setDefaultTimeout(8000);
    const pageErrors = [];
    const consoleErrors = [];
    const unexpected = [];
    const posts = [];
    const replies = [];

    page.on('pageerror', error => pageErrors.push(error.message));
    page.on('console', message => {
        if (message.type() === 'error') consoleErrors.push(message.text());
    });
    t.after(() => {
        assert.deepEqual(pageErrors, []);
        assert.deepEqual(unexpected, []);
        const expectedErrors = consoleErrors.filter(text =>
            ((captchaDown || jobsDown) && /^Failed to load resource/.test(text)) ||
            (posts.length > 0 && /^Failed to load resource/.test(text)) ||
            (jobsDown && text.includes('Erro ao carregar vagas'))
        );
        assert.deepEqual(consoleErrors.filter(text => !expectedErrors.includes(text)), []);
    });

    await page.route('**/*', async route => {
        const request = route.request();
        const url = new URL(request.url());
        if (url.href === endpoint) {
            assert.equal(request.method(), 'POST');
            assert.equal(request.headers().accept, 'application/json');
            posts.push(await new Response(request.postDataBuffer(), {
                headers: { 'content-type': request.headers()['content-type'] }
            }).formData());
            const reply = await replies.shift();
            if (reply === 'network') return route.abort('failed');
            if (typeof reply !== 'number') unexpected.push('POST sem resposta mock configurada');
            return route.fulfill({
                status: reply || 500,
                json: { ok: reply >= 200 && reply < 300 },
                headers: { 'access-control-allow-origin': '*' }
            });
        }
        if (url.origin === new URL(home).origin && request.method() === 'GET') return route.continue();
        if (url.hostname === 'cdn.tailwindcss.com') {
            return route.fulfill({ contentType: 'application/javascript', body: tailwind });
        }
        if (url.hostname === 'fonts.googleapis.com') return route.fulfill({ contentType: 'text/css', body: '' });
        if (url.hostname === 'challenges.cloudflare.com') {
            if (captchaDown) return route.abort('failed');
            assert.equal(url.search, '?render=explicit');
            return route.fulfill({ contentType: 'application/javascript', body: turnstileMock });
        }
        if (url.hostname === 'opensheet.elk.sh') {
            if (jobsDown) return route.abort('failed');
            return route.fulfill({ json: [{ SITE: 'OK', Cargo: 'Vaga simulada' }] });
        }
        unexpected.push(url.origin + url.pathname);
        return route.abort('blockedbyclient');
    });

    if (useClock) await page.clock.install();
    assert.equal((await page.goto(home)).status(), 200);
    const submit = page.locator('#submit-btn');
    const form = page.locator('#contactForm');
    const status = page.locator('#form-status');
    const captchaStatus = page.locator('#contact-captcha-status');

    async function waitText(locator, text) {
        await locator.filter({ hasText: text }).waitFor();
    }

    async function solve(token, index) {
        await page.evaluate(([value, widget]) => {
            (widget === undefined ? mockWidgets.at(-1) : mockWidgets[widget]).options.callback(value);
        }, [token, index]);
    }

    async function fill(email = '') {
        await form.locator('[name="name"]').fill('Pessoa de Teste');
        await form.locator('[name="company"]').fill('Empresa de Teste');
        await form.locator('[name="phone"]').fill('0000-0000');
        await form.locator('[name="challenge"]').selectOption('recrutamento');
        await form.locator('[name="email"]').fill(email);
        await form.locator('[name="message"]').fill('Mensagem simulada');
    }

    return { page, form, submit, status, captchaStatus, posts, replies, waitText, solve, fill };
}

test('contrato dos campos, payload único, clique concorrente e novo envio após sucesso', async t => {
    const { page, form, submit, status, posts, replies, waitText, solve, fill } = await setup(t);
    assert.equal(await form.getAttribute('action'), endpoint);
    assert.equal(await form.getAttribute('method'), 'POST');
    assert.deepEqual(await form.locator('[name]').evaluateAll(elements =>
        Object.fromEntries(elements.map(field => [field.name, field.required]))), {
        _gotcha: false, 'cf-turnstile-response': false, name: true, company: true,
        phone: true, email: false, challenge: true, message: false
    });
    assert.equal(await form.locator('select').inputValue(), '');
    assert.equal(await form.locator('select option').count(), 6);
    assert.equal(await form.evaluate(element => element.checkValidity()), false);
    assert.equal(await form.locator('label[for]').count(), 7);
    assert.equal(await form.locator('#contact-whatsapp').getAttribute('href'), whatsapp);
    assert.equal(await status.getAttribute('aria-live'), 'polite');

    await fill();
    await form.evaluate(element => element.dispatchEvent(new Event('submit', { cancelable: true })));
    await waitText(status, 'Conclua a verificação');
    assert.equal(posts.length, 0);
    assert.equal(await submit.isDisabled(), true);
    await solve('token-1');

    let respond;
    replies.push(new Promise(resolve => { respond = resolve; }));
    await submit.click();
    await waitText(status, 'Enviando sua solicitação');
    assert.equal(await submit.textContent(), 'Enviando...');
    assert.equal(await submit.isDisabled(), true);
    await solve('callback-atrasado', 0);
    await form.evaluate(element => element.dispatchEvent(new Event('submit', { cancelable: true })));
    assert.equal(await submit.isDisabled(), true);
    assert.equal(await form.locator('[name="cf-turnstile-response"]').inputValue(), '');

    respond(200);
    await waitText(status, 'Recebemos sua solicitação');
    assert.equal(posts.length, 1);
    assert.deepEqual(posts[0].getAll('cf-turnstile-response'), ['token-1']);
    assert.equal(posts[0].has('email'), false);
    assert.equal(posts[0].get('_gotcha'), '');
    assert.equal(posts[0].get('challenge'), 'recrutamento');
    assert.equal(posts[0].has('urgency'), false);
    assert.equal((await submit.textContent()).trim(), label);
    assert.equal(await form.locator('[name="company"]').inputValue(), '');
    assert.equal(await form.locator('select').inputValue(), '');
    assert.equal(await page.evaluate(() => mockWidgets[0].removed), true);
    await solve('outro-callback-atrasado', 0);
    assert.equal(await submit.isDisabled(), true);

    await fill('teste@example.invalid');
    await solve('token-2');
    replies.push(200);
    await submit.click();
    await waitText(status, 'Recebemos sua solicitação');
    assert.equal(posts.length, 2);
    assert.deepEqual(posts[1].getAll('cf-turnstile-response'), ['token-2']);
    assert.equal(posts[1].get('email'), 'teste@example.invalid');
    assert.equal(await submit.isDisabled(), true);
});

test('HTTP 422, HTTP 503 e rejeição de rede preservam campos e renovam o desafio', async t => {
    const { form, submit, status, posts, replies, waitText, solve, fill } = await setup(t);
    await fill('teste@example.invalid');
    const enteredFields = ['name', 'company', 'phone', 'email', 'challenge', 'message'];
    const readValues = () => Promise.all(enteredFields.map(name => form.locator(`[name="${name}"]`).inputValue()));
    const original = await readValues();
    for (const reply of [422, 503, 'network']) {
        await solve('token-' + reply);
        replies.push(reply);
        await submit.click();
        await waitText(status, reply === 'network' ? 'Não foi possível confirmar' : 'O envio não foi aceito');
        assert.deepEqual(await readValues(), original);
        assert.equal(await submit.isDisabled(), true);
        assert.equal((await submit.textContent()).trim(), label);
        assert.equal(await form.locator('[name="cf-turnstile-response"]').inputValue(), '');
    }
    assert.deepEqual(posts.map(post => post.getAll('cf-turnstile-response')), [
        ['token-422'], ['token-503'], ['token-network']
    ]);
});

test('expiração, erro, timeout e callback vazio impedem o envio e permitem reiniciar', async t => {
    const { page, form, submit, captchaStatus, posts, waitText, solve, fill } = await setup(t);
    await fill();
    const retry = form.locator('#contact-captcha-retry');
    const failures = [
        ['expired-callback', 'expirou'],
        ['error-callback', 'Falha na verificação'],
        ['timeout-callback', 'tempo da verificação terminou'],
        ['callback', 'Verificação incompleta']
    ];
    for (const [index, [callback, text]] of failures.entries()) {
        if (callback !== 'callback') await solve('token-' + index);
        await page.evaluate(name => mockWidgets.at(-1).options[name](''), callback);
        await waitText(captchaStatus, text);
        await solve('callback-atrasado', index);
        assert.equal(await submit.isDisabled(), true);
        assert.equal(await form.locator('[name="cf-turnstile-response"]').inputValue(), '');
        await retry.click();
        assert.equal(await page.evaluate(id => mockWidgets[id].removed, index), true);
    }
    assert.equal(await form.locator('[name="message"]').inputValue(), 'Mensagem simulada');
    assert.equal(posts.length, 0);
});

test('desafio silencioso e timeout do envio liberam recuperação sem repetir o POST', async t => {
    const { page, form, submit, status, captchaStatus, posts, replies, waitText, solve, fill } = await setup(t, { useClock: true });
    await page.clock.fastForward(30001);
    await waitText(captchaStatus, 'verificação está demorando');
    assert.equal(await form.locator('#contact-captcha-retry').isVisible(), true);
    await solve('token-depois-da-espera');
    assert.equal(await submit.isEnabled(), true);

    await fill();
    let respond;
    replies.push(new Promise(resolve => { respond = resolve; }));
    try {
        await Promise.all([page.waitForRequest(endpoint), submit.click()]);
        await page.clock.fastForward(20001);
        await waitText(status, 'Não foi possível confirmar');
        assert.equal(await submit.isDisabled(), true);
        assert.equal((await submit.textContent()).trim(), label);
        assert.equal(await form.locator('[name="name"]').inputValue(), 'Pessoa de Teste');
        assert.equal(posts.length, 1);
    } finally {
        respond(200);
    }
});

test('script de captcha e OpenSheet indisponíveis preservam home e WhatsApp', async t => {
    const { page, form, submit, captchaStatus, waitText, posts } = await setup(t, {
        captchaDown: true, jobsDown: true
    });
    await waitText(captchaStatus, 'verificação está indisponível');
    assert.equal(await page.locator('#contato').count(), 1);
    assert.equal(await submit.isDisabled(), true);
    const fallback = form.locator('#contact-whatsapp');
    assert.equal(await fallback.isVisible(), true);
    assert.equal(await fallback.getAttribute('href'), whatsapp);
    assert.equal(posts.length, 0);
});

for (const width of [320, 360, 390, 768]) {
    test(`formulário, âncora, vagas e navegação a ${width}px`, async t => {
        const { page, form, submit, waitText, posts } = await setup(t, { width });
        await page.locator('#atualizar-vagas').click();
        await waitText(page.locator('#anuncios-container'), 'Vaga simulada');
        const apply = page.locator('#anuncios-container').getByRole('link', { name: 'Candidate-se' });
        assert.match(await apply.getAttribute('href'), /^https:\/\/docs\.google\.com\/forms\//);
        if (width < 1024) {
            const menu = page.locator('#menuBtn');
            await menu.click();
            assert.equal(await menu.getAttribute('aria-expanded'), 'true');
            await page.locator('#mobileMenu a[href="#contato"]').click();
            assert.equal(await menu.getAttribute('aria-expanded'), 'false');
        } else {
            await page.getByRole('link', { name: 'Ir para seção de contato', exact: true }).click();
        }
        const formBounds = await form.boundingBox();
        for (const field of await form.locator('input:not([type="hidden"]):not([name="_gotcha"]), select, textarea, iframe, #submit-btn, #contact-whatsapp').all()) {
            const bounds = await field.boundingBox();
            assert.ok(bounds && bounds.x >= formBounds.x - 1 && bounds.x + bounds.width <= formBounds.x + formBounds.width + 1);
        }
        assert.equal(await submit.isDisabled(), true);
        assert.equal(await form.locator('#contact-whatsapp').getAttribute('href'), whatsapp);
        assert.equal(posts.length, 0);
    });
}
