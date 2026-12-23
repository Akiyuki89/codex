## sintaxe-da-lua
- É uma linguagem pequena, feita para ser embutida em outros programas. Os blocos terminam em `end`.
- Declare com `local`. Sem ele, a variável é global.
- Só `nil` e `false` são falsos. Zero é verdadeiro.

## tabelas-em-lua
- A tabela é a única estrutura composta: faz o papel de lista, dicionário e objeto.
- A contagem começa em 1.
- Um `nil` no meio torna o `#` pouco confiável, e `pairs` não garante a ordem.

## metatabelas-em-lua
- Uma metatabela define o comportamento de outra tabela.
- `__index` diz onde procurar um campo ausente. É assim que se criam objetos com métodos.
- Chame métodos com dois-pontos, como `conta:depositar(10)`. Com ponto, falta o `self`.
