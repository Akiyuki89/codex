## npm-e-pacotes
- O `package.json` descreve o projeto, e o `package-lock.json` fixa a versão exata de cada pacote.
- `^1.4.0` aceita qualquer 1.x mais nova. Quem segura a versão é o lock: não o apague para resolver um conflito.
- Pacotes podem executar código na instalação. Instale só o que você reconhece.

## streams
- Processam os dados em pedaços, sem carregar tudo na memória.
- Use `pipeline()`: o `.pipe()` sozinho não trata os erros.
- Um pedaço pode cortar uma linha no meio, e a transformação precisa prever isso.

## servidor-http-no-node
- O `node:http` escuta uma porta e executa uma função para cada requisição.
- Express, Fastify e NestJS acrescentam rotas, validação e organização a essa base.
- Função síncrona ou cálculo pesado trava todas as conexões do processo.

## variaveis-de-ambiente
- Guardam o que muda entre os ambientes, fora do código, e ficam em `process.env`.
- Chegam sempre como texto: converta números e booleanos.
- O `.env` não vai para o repositório.
