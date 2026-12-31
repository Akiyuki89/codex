> [!definicao]
>
> Uma **feature flag** (bandeira de recurso) é uma chave no código: "a tela nova está ligada para esta pessoa?". O **Flagship** guarda essas chaves e as regras. Você muda no painel, e em segundos o site muda, **sem publicar de novo**.

> [!analogia] O provador da loja
>
> A costureira fez um modelo novo. Em vez de trocar todos os manequins, a loja mostra a peça **a algumas clientes**, sempre as mesmas. Se agrada, vai para a vitrine. Se a costura abre, volta ao ateliê, e a maioria nem ficou sabendo.

```animacao
provador-da-loja-cloudflare
```

## Perguntar pela chave

```js index.js
export default {
  async fetch(request, env) {
    const usuario = request.headers.get("x-usuario");
    const equipe = request.headers.get("x-plano") === "equipe";

    const { value, reason } = await env.CHAVES.getBooleanDetails("pagamento-novo", false, {
      usuario, plano: equipe ? "equipe" : "comum",
    });
    return new Response(`${usuario}: tela ${value ? "NOVA" : "antiga"} (${reason})\n`);
  },
};
```

```json wrangler.jsonc
{
  "name": "loja",
  "main": "index.js",
  "compatibility_date": "2026-12-01",
  "flagship": [{ "binding": "CHAVES", "app_id": "loja" }]
}
```

O segundo argumento, `false`, é o **valor de segurança**: o que vale se a chave não existir ou o serviço falhar. Escolha sempre o comportamento antigo.

## Criar a chave e as regras

O Wrangler tem um cofre local de chaves, com `--local`. Dá para ver tudo sem conta:

```bash
npx wrangler flagship flags create loja pagamento-novo -V on=true -V off=false --default off --rule "serve=on; when=plano equals equipe" --rule "serve=on; rollout=30%@usuario" --local
```

```text uma pessoa da equipe, uma pessoa comum duas vezes, e 200 pessoas
marta: tela NOVA (TARGETING_MATCH)
ana: tela antiga (DEFAULT)
ana: tela antiga (DEFAULT)
de 200 pessoas comuns, viram a tela nova: 63
```

A equipe vê sempre. Entre as pessoas comuns, foram **perto de 30%**, e não 60 certinhas: o sorteio usa o número de cada uma. A Ana perguntou duas vezes e recebeu a mesma resposta.

## Por que a mesma pessoa não troca de tela

O Flagship faz uma conta com o `usuario` e o encaixa numa posição de 0 a 100. A posição não muda. Ao subir de 30% para 50%, quem já via **continua vendo**, e mais gente entra.

Se você não mandar o `usuario`, o sorteio é novo a cada pedido, e a tela pisca entre as duas.

## Quatro usos

| Uso | Exemplo |
| --- | --- |
| Liberar aos poucos | 1%, 10%, 50%, 100% |
| Botão de pânico | Desligar a busca nova sem publicar nada |
| Liberar por grupo | Só para o plano empresa |
| Ajustar um valor | Número de itens por página, sem mexer no código |

Além de verdadeiro e falso, uma chave pode guardar texto, número ou JSON.

```ramos
É uma chave ou outra coisa?
Pense em quem decide e por quanto tempo
Novidade sendo liberada -> chave, por algumas semanas
Código novo com risco -> publicação gradual do Worker
Senha ou token -> segredo, nunca uma chave
Quem pode entrar no painel -> permissão, no banco
```

## Chave não é permissão

A chave decide **o que aparece**. Ela não protege nada. Se o botão some, mas a rota continua aberta, qualquer um chama a rota. Confira a permissão no servidor, com ou sem chave.

## O que ainda não está claro

Em dezembro de 2026, o Wrangler marca os comandos do Flagship como *open beta*, e a documentação lista os limites (5 mil chaves por aplicação, por exemplo), sem uma tabela de preços. **Confira o custo no painel** antes de depender dele num sistema grande.

> [!nao] Dá para sair depois
>
> O Flagship segue o **OpenFeature**, um padrão aberto. Se usar a biblioteca do padrão em vez do binding, trocar de fornecedor muda uma linha. O binding é mais direto dentro de um Worker.

> [!atencao] Toda chave nasce com data para morrer
>
> Cada chave dobra os caminhos do código. Dez chaves esquecidas são mil combinações que ninguém testou. Ao criar uma, anote quem é o dono e quando ela sai. Chegou a 100% e está tudo bem? Apague o `if` e a chave.
