> [!definicao]
>
> A **cadeia de suprimentos** de um software é tudo que participa dele: bibliotecas, imagens, ferramentas de construção e as contas de quem publica. O **SBOM** é a **lista** desses componentes, em um formato que máquinas leem.

> [!analogia] A lista de ingredientes do bolo
>
> Na festa, uma criança tem **alergia a amendoim**. Alguém pergunta: “tem no bolo?” Quem fez usou uma cobertura **pronta**, de pacote. O que há **dentro** da cobertura? Se o rótulo foi para o lixo, ninguém sabe. Com a **lista colada na caixa**, a resposta sai em dez segundos. E, quando a fábrica avisar que um lote veio estragado, você sabe se é o **seu**.

```animacao
ingredientes-do-bolo-cy
```

## Por onde a peça ruim entra

| Caminho | O que acontece | Defesa |
| --- | --- | --- |
| Falha descoberta depois | A peça era boa, e envelheceu | SBOM e atualização |
| Conta do autor invadida | Versão nova maliciosa | Esperar alguns dias, fixar versão |
| Nome parecido | `reqeusts` no lugar de `requests` | Conferir antes, lista aprovada |
| Nome interno publicado por outro | A ferramenta baixa o de fora | Reservar o nome, fixar a origem |
| Ferramenta do pipeline trocada | Rouba os segredos | [Fixar pelo commit](/conceitos/seguranca-no-pipeline) |
| Mantenedor cansado e um “ajudante” paciente | Porta escondida, como no **xz**, em 2024 | Diversidade, olhar da comunidade |

## Gerar a lista

Usamos o Syft em uma pasta com duas bibliotecas Python:

```bash
syft dir:. -o cyclonedx-json > sbom.json
```

O arquivo saiu no formato CycloneDX 1.7. O que importa, resumido:

```json
["jinja2","3.1.2","pkg:pypi/jinja2@3.1.2"]
["requests","2.31.0","pkg:pypi/requests@2.31.0"]
```

O endereço que começa com `pkg:` é um nome universal: ecossistema, pacote e versão. Com ele, qualquer ferramenta sabe do que se trata.

## Usar a lista

Entregamos o SBOM, **sem o código**, ao Grype:

```text saída
$ grype sbom:sbom.json
NAME      INSTALLED  FIXED IN  VULNERABILITY        SEVERITY  EPSS
requests  2.31.0     2.32.4    GHSA-9hjg-9r4m-mvj7  Medium    1.0%
jinja2    3.1.2      3.1.4     GHSA-h75v-3vvj-5mfj  Medium    1.0%
jinja2    3.1.2      3.1.3     GHSA-h5c8-rqwp-cp95  Medium    0.9%
...
```

Esse é o ponto. Daqui a oito meses sai uma falha nova. Você pergunta às **listas guardadas** “quem tem `jinja2`?” e responde em minutos, sem reconstruir nada.

## Fixar com o selo

Uma versão fixa ainda confia no servidor. O hash confere o **conteúdo**:

```text requirements.txt
jinja2==3.1.6 \
    --hash=sha256:<o hash publicado do arquivo>
```

Com `pip install --require-hashes`, um pacote trocado não instala. O `package-lock.json` do npm e o `go.sum` do Go fazem isso sozinhos: guarde-os no Git, e use `npm ci`.

## E a assinatura?

[SBOM e provenance](/conceitos/sbom-e-provenance) e [Assinar imagens](/conceitos/assinar-imagens) mostram como provar que a imagem saiu do **seu** pipeline. O [SLSA](https://slsa.dev/) organiza isso em níveis.

- [ ] Todo produto publicado tem um SBOM guardado, por versão
- [ ] As versões estão fixas, com hash
- [ ] Versões novas esperam alguns dias, menos as de correção grave
- [ ] Antes de adicionar uma biblioteca: quem mantém? Preciso mesmo?
- [ ] Sei responder “temos X?” em menos de uma hora

> [!nao] Gerar o SBOM para cumprir tabela
>
> Um arquivo em uma pasta que ninguém abre não ajudou ninguém. O valor aparece no dia da falha. Ensaie: escolha uma biblioteca e pergunte **onde** ela está.

> [!atencao] A lista mostra o que há, e não o que se usa
>
> Uma falha em uma função que você nunca chama pode não afetar você. Isso pede análise, e há um formato para registrar a conclusão, o **VEX**. Na dúvida, atualizar é mais rápido do que discutir.
