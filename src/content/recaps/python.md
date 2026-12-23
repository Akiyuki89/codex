## sintaxe-do-python
- O recuo das linhas define os blocos. Variáveis não são declaradas, e funções usam `def`.
- Os tipos são conferidos na execução. Anotações e um verificador adiantam os erros.
- Não use uma lista como valor padrão de parâmetro: ela é compartilhada entre as chamadas.

## listas-e-dicionarios
- A lista guarda itens em ordem. O dicionário encontra o valor pela chave.
- `b = a` não copia a lista. Use `a.copy()`.
- A compreensão cria uma lista em uma linha. Se tiver muitas condições, use um laço.

## geradores-em-python
- Uma função com `yield` entrega um valor por vez, só quando alguém pede.
- Economiza memória em sequências grandes.
- Só pode ser percorrido uma vez, e não tem tamanho nem índice.
