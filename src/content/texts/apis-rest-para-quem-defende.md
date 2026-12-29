> [!definicao]
>
> Uma **API** é a porta de um sistema para outros programas. **REST** é um jeito de organizá-la: cada coisa tem um **endereço**, como `/api/boletins/7`, e o [método HTTP](/conceitos/metodos-e-codigos-de-status) diz o que fazer com ela.

> [!analogia] O almoxarifado da escola
>
> Tudo tem **prateleira e número**: bola 12, projetor 3. Você preenche uma ficha e o responsável busca. Um bom responsável faz três perguntas. **Quem é você?** **Pode pegar este item?** E, na ficha, **você só preencheu os campos que são seus?** O campo “aprovado pela direção” está impresso no papel, mas não é o aluno que marca.

```animacao
ficha-do-almoxarifado-cy
```

## O desenho

| Pedido | Significa |
| --- | --- |
| `GET /api/avisos` | Listar os avisos |
| `GET /api/boletins/7` | Ler o boletim 7 |
| `PATCH /api/alunos/eu` | Mudar uma parte dos meus dados |
| `DELETE /api/avisos/1` | Apagar o aviso 1 |

É previsível, e isso é bom para todo mundo. Quem viu o boletim 7 imagina que existe o 8. Portanto, **a segurança não pode depender de ninguém adivinhar o endereço**. Quem decide é a conferência de [autorização](/conceitos/autenticacao-e-autorizacao), em cada pedido.

## A falha de entrada: o campo que ninguém esperava

**Modelo mental.** A tela tem um campo, o telefone. O programa pega **tudo** o que chegou e grava no banco. Se o registro também tem `bolsa` ou `papel`, quem mandar esse campo a mais altera o que não devia. É a **atribuição em massa**.

**Como corrigir.** Uma lista do que se aceita, e recusa para o resto:

```js
const d = JSON.parse(await corpo(req)); const aceitos = ["telefone"];
const extras = Object.keys(d).filter((k) => !aceitos.includes(k));
if (extras.length) {
  registra("campo_recusado", { ip, usuario: s.usuario, campos: extras });
  return json(res, 422, { erro: "campos não permitidos", campos: extras });
}
```

O teste da Ana, com o campo certo e depois com um a mais:

```text
{"id":7,"nome":"Ana","telefone":"0000-1234"}
200
{"erro":"campos não permitidos","campos":["bolsa"]}
422
```

**Como aparece no log.** Recusar em silêncio perde a pista. Com o registro, ela fica:

```json portal.log
{"evento":"campo_recusado","usuario":"ana","campos":["bolsa"]}
```

Uma vez pode ser um aplicativo desatualizado. Dez nomes de campo diferentes em um minuto são alguém tentando adivinhar.

## A falha de saída: dado demais

**Modelo mental.** A API devolve o registro inteiro, e a tela mostra só o nome. O resto “não aparece”, mas chegou: qualquer pessoa vê no [DevTools](/conceitos/ver-requisicoes-no-devtools).

**Como corrigir.** Escolha os campos na saída também. No portal, a resposta sai de `const { id, nome, telefone }`, e o campo `bolsa` fica no servidor. Um campo novo no banco não vaza sozinho.

O OWASP junta as duas falhas em um item só, o **API3** da lista [API Security Top 10](https://owasp.org/www-project-api-security/): permissão quebrada no nível do **campo**.

## A falha de quantidade

Uma API sem limite deixa um único cliente pedir um milhão de linhas, ou mandar um arquivo de 2 GB como “telefone”. Três travas resolvem a maior parte:

| Trava | Exemplo | Resposta |
| --- | --- | --- |
| Tamanho do corpo | Até 10 mil caracteres | `413` |
| Itens por página | Até 100, mesmo que peçam 10 mil | `200`, com 100 |
| Pedidos por minuto | 5 no login, mais no resto | `429` |

- [ ] Toda rota exige autenticação, salvo as públicas, que estão em uma lista
- [ ] Entrada validada: tipo, tamanho, valores
- [ ] `Content-Type` conferido; no portal, o que não é JSON recebe `415`
- [ ] Rotas antigas, como `/v1`, têm dono e data para sair

> [!nao] Confiar em número difícil de adivinhar
>
> Trocar o `7` por um UUID ajuda pouco. O código aparece em links, logs e capturas de tela. Use, se quiser, e confira a permissão do mesmo jeito.

> [!atencao] A documentação é um mapa, inclusive para a defesa
>
> Um arquivo **OpenAPI** lista todas as rotas. Compare com o que aparece no log do servidor. Rota no log que não está no arquivo é uma API que ninguém lembra que existe.
