> [!definicao]
>
> Um **artefato** é um arquivo que a execução produziu e você quer **guardar**: o pacote pronto, o relatório de testes, a captura de tela da falha.

> [!analogia] O elevador de carga
>
> Entre as cozinhas, o bilhete passa pela janelinha. A **travessa** vai pelo elevador: alguém coloca embaixo, outro retira em cima.

## De um job para o outro

```yaml
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - run: npm ci && npm run build
      - uses: actions/upload-artifact@v7
        with:
          name: site
          path: dist/
          retention-days: 5
          if-no-files-found: error

  publicar:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - uses: actions/download-artifact@v8
        with:
          name: site
          path: dist
      - run: ls dist
```

`if-no-files-found: error` evita publicar um pacote **vazio** sem perceber. O padrão é só avisar.

## Cache ou artefato?

| | Cache | Artefato |
| --- | --- | --- |
| Para quê | Acelerar | Guardar o resultado |
| Se sumir | Só fica mais lento | Você perdeu o que queria |
| Usado por | Próximas execuções | Outro job, ou você, baixando |
| Exemplo | Pacotes do npm | O site gerado |

> [!sim] Construa uma vez, publique várias
>
> O pacote testado em homologação deve ser **o mesmo** que vai para produção. Se você gera de novo, está publicando algo que ninguém testou.

## Matrix com artefatos

Nomes não podem se repetir na mesma execução. Coloque a combinação no nome:

```yaml
- uses: actions/upload-artifact@v7
  with:
    name: relatorio-${{ matrix.sistema }}-${{ matrix.node }}
    path: coverage/
```

> [!atencao] Artefatos são legíveis
>
> Quem pode ler o repositório pode baixar. Confira se o pacote não leva um `.env` junto. Arquivos ocultos ficam de fora por padrão, e é melhor deixar assim.
