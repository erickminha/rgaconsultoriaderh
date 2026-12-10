#!/usr/bin/env python3
"""Verificações locais de arquivos estáticos, sem acesso à rede."""

import argparse
from collections import Counter
from html.parser import HTMLParser
import json
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory
from urllib.parse import unquote, urlsplit

ENDPOINT = "https://formspree.io/f/mnngbjkg"
TEL = "tel:+5521978977392"
WHATSAPP = "5521978977392"
TELEFONE = "(21) 97897-7392"
NUMEROS_ANTIGOS = ("981" + "52-2065", "5592" + "9815" + "22065")
TIPOS_JS = {"", "module", "text/javascript", "application/javascript"}


class Pagina(HTMLParser):
    def __init__(self, arquivo):
        super().__init__()
        self.arquivo = arquivo
        self.texto = arquivo.read_text(encoding="utf-8")
        self.ids = Counter()
        self.tags = Counter()
        self.fechamentos = Counter()
        self.referencias = []
        self.forms = []
        self.scripts = []
        self.script = None
        self.feed(self.texto)
        self.close()

    def handle_starttag(self, tag, attrs):
        self.tags[tag] += 1
        atributos = dict(attrs)
        linha = self.getpos()[0]
        if atributos.get("id"):
            self.ids[atributos["id"]] += 1
        for nome in ("href", "src"):
            if nome in atributos:
                self.referencias.append((linha, tag, atributos[nome] or ""))
        if tag == "form":
            self.forms.append(atributos)
        if tag == "script" and "src" not in atributos:
            tipo = (atributos.get("type") or "").split(";")[0].strip().lower()
            self.script = []
            self.scripts.append((linha, tipo, self.script))

    def handle_endtag(self, tag):
        self.fechamentos[tag] += 1
        if tag == "script":
            self.script = None

    def handle_data(self, data):
        if self.script is not None:
            self.script.append(data)


def verificar_referencias(pagina, raiz, paginas, problemas):
    verificadas = 0
    for linha, tag, valor in pagina.referencias:
        url = urlsplit(valor.strip())
        if url.scheme or url.netloc:
            continue
        verificadas += 1
        onde = f"{pagina.arquivo.relative_to(raiz)}:{linha}"
        if tag == "a" and valor.strip() in ("", "#"):
            problemas.append(f"{onde} link sem destino ({valor!r})")
            continue
        caminho = unquote(url.path)
        if caminho.startswith("/"):
            alvo = raiz / caminho.lstrip("/")
        elif caminho:
            alvo = pagina.arquivo.parent / caminho
        else:
            alvo = pagina.arquivo
        alvo = alvo.resolve()
        if alvo.is_dir():
            alvo = (alvo / "index.html").resolve()
        if not alvo.is_relative_to(raiz) or not alvo.is_file():
            problemas.append(f"{onde} arquivo local ausente ou fora da raiz ({valor})")
        elif url.fragment and alvo in paginas:
            fragmento = unquote(url.fragment)
            if fragmento not in paginas[alvo].ids:
                problemas.append(f"{onde} âncora #{fragmento} ausente em {alvo.relative_to(raiz)}")
    return verificadas


def rejeitar_constante_json(valor):
    raise ValueError(f"constante fora do padrão JSON ({valor})")


def verificar_scripts(pagina, raiz, node, temporario, problemas):
    js = json_ld = 0
    for linha, tipo, partes in pagina.scripts:
        onde = f"{pagina.arquivo.relative_to(raiz)}:{linha}"
        codigo = "".join(partes)
        if tipo == "application/ld+json":
            json_ld += 1
            try:
                json.loads(codigo, parse_constant=rejeitar_constante_json)
            except ValueError as erro:
                problemas.append(f"{onde} JSON-LD inválido ({erro})")
        elif node and tipo in TIPOS_JS:
            js += 1
            extensao = ".mjs" if tipo == "module" else ".cjs"
            arquivo = temporario / f"inline{extensao}"
            arquivo.write_text(codigo, encoding="utf-8")
            resultado = subprocess.run([node, "--check", str(arquivo)], capture_output=True, text=True)
            if resultado.returncode:
                problemas.append(f"{onde} node --check falhou\n{resultado.stderr.rstrip()}")
    return js, json_ld


def verificar_contatos(home, problemas):
    if not any(form.get("id") == "contactForm" and form.get("action") == ENDPOINT
               and (form.get("method") or "").upper() == "POST" for form in home.forms):
        problemas.append("index.html sem #contactForm com o endpoint e método POST esperados")
    links = [valor for _, tag, valor in home.referencias if tag == "a"]
    telefones = [valor for valor in links if valor.lower().startswith("tel:")]
    whatsapps = [urlsplit(valor) for valor in links if urlsplit(valor).hostname == "wa.me"]
    if not telefones or set(telefones) != {TEL} or TELEFONE not in home.texto:
        problemas.append("index.html sem o telefone institucional esperado nos links e no texto")
    if not whatsapps or any(url.scheme != "https" or url.netloc != "wa.me"
                            or url.path != f"/{WHATSAPP}" for url in whatsapps):
        problemas.append("index.html sem os links wa.me com o número institucional esperado")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("raiz", nargs="?", type=Path, default=Path(__file__).resolve().parents[2],
                        help="raiz do site a verificar, inclusive um checkout separado da base")
    raiz = parser.parse_args().raiz.resolve()
    problemas = []
    print("HTMLParser tolerante: inspeção estrutural e sintática parcial, sem validar conformidade HTML.")
    for nome in ("index.html", "logo.png"):
        arquivo = raiz / nome
        if arquivo.is_file():
            print(f"{nome}: {arquivo.stat().st_size} bytes")
        else:
            problemas.append(f"arquivo obrigatório ausente: {nome}")

    paginas = {arquivo.resolve(): Pagina(arquivo.resolve())
               for arquivo in sorted(raiz.glob("*.html")) if arquivo.is_file()}
    home = paginas.get(raiz / "index.html")
    if home:
        verificar_contatos(home, problemas)

    node = shutil.which("node")
    js = json_ld = 0
    with TemporaryDirectory(prefix="rga-epico-06-") as temporario:
        for pagina in paginas.values():
            nome = pagina.arquivo.relative_to(raiz)
            for tag in ("html", "head", "body", "title"):
                if pagina.tags[tag] != 1 or pagina.fechamentos[tag] != 1:
                    problemas.append(f"{nome}: esperada uma abertura e um fechamento de <{tag}>")
            for identificador, quantidade in pagina.ids.items():
                if quantidade > 1:
                    problemas.append(f"{nome}: id duplicado ({identificador})")
            for numero in NUMEROS_ANTIGOS:
                if numero in pagina.texto:
                    problemas.append(f"{nome}: ocorrência do número antigo {numero}")
            referencias = verificar_referencias(pagina, raiz, paginas, problemas)
            print(f"{nome}: {len(pagina.ids)} IDs e {referencias} referências locais inspecionadas")
            total_js, total_json = verificar_scripts(pagina, raiz, node, Path(temporario), problemas)
            js += total_js
            json_ld += total_json

    print(f"JavaScript inline: {js} bloco(s) com node --check." if node
          else "JavaScript inline: não executado (Node indisponível).")
    print(f"JSON-LD: {json_ld} bloco(s) analisado(s)." if json_ld
          else "JSON-LD: ausente nas páginas inspecionadas.")
    if home:
        print("Contratos inspecionados: Formspree POST, telefone legível, tel e wa.me da home.")
    for problema in problemas:
        print(f"FALHA: {problema}")
    print(f"Total: {len(problemas)} problema(s).")
    return 1 if problemas else 0


if __name__ == "__main__":
    raise SystemExit(main())
