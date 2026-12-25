> [!definicao]
>
> Submodules e subtrees são duas formas de o Git dizer: “quer misturar repositórios? Parabéns, você escolheu dor”. Às vezes, é a dor certa.

## Submodule: um ponteiro

O seu repositório **não guarda** o conteúdo do outro. Guarda o endereço e **um commit específico**.

```animacao
submodule-e-um-ponteiro
```

```bash
git submodule add https://github.com/empresa/lib.git libs/lib
git commit -m "chore: adiciona a lib como submodule"
```

Quem clona precisa de um passo a mais:

```bash
git clone --recurse-submodules URL
git submodule update --init --recursive    # se já clonou sem
```

Para usar uma versão mais nova da lib, atualize e **grave o novo ponteiro**:

```bash
git submodule update --remote libs/lib
git add libs/lib
git commit -m "chore: atualiza a lib"
```

## Subtree: uma cópia

Traz os arquivos do outro repositório para dentro do seu, como arquivos normais. Quem clona recebe tudo, sem saber que existe outro repositório.

```bash
git subtree add --prefix=libs/lib URL main --squash
git subtree pull --prefix=libs/lib URL main --squash    # atualiza
git subtree push --prefix=libs/lib URL main             # devolve mudanças
```

## Qual escolher?

| | Submodule | Subtree |
| --- | --- | --- |
| O que guarda | Endereço e commit | Os arquivos |
| Clonar | Passo extra | Normal |
| CI | Precisa de configuração e acesso | Normal |
| Tamanho do repositório | Pequeno | Cresce |

> [!sim] Quando faz sentido
>
> Você precisa do **código-fonte** de outro projeto, travado em um commit exato: firmware, código de fornecedor, uma lib interna sem pacote.

> [!nao] Para uma dependência comum
>
> Use npm, pip ou Go modules. Se os dois repositórios são seus e mudam juntos, pense em um [monorepo](/conceitos/monorepo-no-git).

Usar submodule sem motivo não é organizar dependências. É colecionar tickets de build quebrado.
