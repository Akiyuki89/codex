## tipos-basicos
- A anotação vem depois do nome, como em `nome: string`. Muitas vezes, o TypeScript descobre o tipo sozinho.
- Os tipos somem na execução: não validam o que vem de fora.
- `any` desliga a verificação. Não o use para calar um erro.

## tipagem-estrutural
- Um valor é aceito pelo formato, e não pelo nome do tipo.
- `as` não confere nada. Dados externos precisam de validação de verdade.
- Prefira `unknown` a `any`: ele obriga a verificar antes de usar.

## generics
- São tipos que recebem outros tipos. O código é escrito uma vez, e a informação do tipo não se perde.
- Se o parâmetro de tipo aparece uma vez só na assinatura, provavelmente é desnecessário.

## unioes-discriminadas
- Um campo literal em comum, como `status`, diz qual dos formatos o valor tem.
- Ao conferir esse campo, o TypeScript libera só as propriedades daquele caso.
- É melhor que um tipo cheio de campos opcionais, que aceita combinações impossíveis.
