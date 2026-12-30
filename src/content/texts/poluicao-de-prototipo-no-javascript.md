> [!definicao]
>
> Objetos do JavaScript procuram no **protótipo** o que não encontram em si. A **poluição** acontece quando dados de fora conseguem **escrever** nesse ancestral. A partir daí, objetos que nada têm com o assunto passam a ter uma propriedade a mais.

> [!analogia] A receita da família
>
> Todos os filhos copiam as receitas do caderno da avó. Quando falta algo na própria receita, olham lá. Um dia, alguém escreveu no caderno dela: *em todo prato, pimenta*. No domingo, o pudim, o suco e a papinha saíram ardidos. Ninguém mexeu na receita da papinha.

```animacao
caderno-da-avo-com-pimenta
```

## Como acontece

Uma função comum junta as preferências enviadas às preferências padrão, entrando em cada nível:

```js juntar.mjs
export function juntar(destino, origem) {
  for (const chave in origem) {
    const v = origem[chave];
    if (v && typeof v === "object") juntar((destino[chave] ??= {}), v);
    else destino[chave] = v;
  }
  return destino;
}
```

Falta uma pergunta: **que nome de chave chegou?** Existe um, `__proto__`, que não é uma propriedade comum. Ele aponta para o ancestral. Um teste com uma palavra sem efeito nenhum:

```js prova.mjs
import { juntar } from "./juntar.mjs";

juntar({ tema: "claro" }, JSON.parse('{"__proto__": {"recado": "oi"}}'));
const outro = {};                                        // nasceu depois, sem relação
console.log("um objeto vazio agora tem:", outro.recado);
```

O resultado:

```text saída
um objeto vazio agora tem: oi
```

Um objeto vazio, criado em outro lugar, respondeu “oi”.

## Por que é grave

O programa está cheio de perguntas como `if (usuario.admin)` e `opcoes.arquivo ?? padrao`. Elas contam com o **vazio**. Se o ancestral ganhar esse nome, o vazio deixa de existir. O efeito vai de travar o servidor até mudar uma decisão de permissão.

E dura até o processo **reiniciar**, para todos os usuários.

## Quatro consertos

```js certo.mjs
const PROIBIDAS = new Set(["__proto__", "constructor", "prototype"]);

export function juntarCerto(destino, origem) {
  for (const chave of Object.keys(origem)) {
    if (PROIBIDAS.has(chave)) throw new Error(`chave proibida: ${chave}`);
    const v = origem[chave];
    if (v && typeof v === "object" && !Array.isArray(v)) {
      const base = Object.hasOwn(destino, chave) ? destino[chave] : Object.create(null);
      destino[chave] = juntarCerto(base, v);
    } else destino[chave] = v;
  }
  return destino;
}

const corpo = JSON.parse('{"__proto__": {"recado": "oi"}}');
try { juntarCerto({}, corpo); } catch (e) { console.log("1. recusa:          ", e.message); }

const { tema = "claro" } = corpo;                         // 2. só os campos que você conhece
console.log("2. campo a campo:   ", { tema });

const prefs = new Map(Object.entries(corpo));             // 3. chave de fora mora em um Map
console.log("3. com Map:         ", prefs.size, "chave,", {}.recado);

console.log("4. usuário comum:   ", juntarCerto({ tema: "claro" }, { cores: { fundo: "azul" } }).cores.fundo);
```

O resultado:

```text saída
1. recusa:           chave proibida: __proto__
2. campo a campo:    { tema: 'claro' }
3. com Map:          1 chave, undefined
4. usuário comum:    azul
```

O melhor é o segundo, e nem precisa saber o que é protótipo: **leia só os campos que você espera**. Um esquema de validação na entrada, como o do [artigo de NoSQL](/conceitos/nosql-injection), faz isso.

E dá para tirar o atalho do Node inteiro:

```text saída
um objeto vazio agora tem: undefined
```

Essa opção remove o `__proto__`. O caminho por `constructor` continua existindo, então ela é reforço. Teste antes: alguma biblioteca antiga pode depender dele.

## Nem sempre é o seu código

Muitos casos conhecidos estavam em **bibliotecas** de juntar, clonar e ler parâmetros. O [inventário](/conceitos/sbom-na-pratica) e o alerta de versões cuidam disso. Para clonar, a linguagem já tem `structuredClone`. Para juntar um nível, `{ ...padrao, ...novo }`. Muita gente carrega uma biblioteca para fazer só isso.

No **navegador**, a falha também existe: parâmetros do endereço viram objeto, o ancestral muda, e um script da página usa o valor. Costuma terminar em [XSS](/conceitos/xss-refletido-armazenado-e-no-dom).

## Perceber

- `__proto__` ou `constructor` em corpo, endereço ou nome de campo. Esperado em uso normal: **zero**;
- erro estranho em lugares sem relação, que some ao reiniciar;
- um teste de sanidade no próprio processo, barato:

```js
if (Object.keys(Object.prototype).length) alarme("protótipo alterado");
```

## Conferência

- [ ] Busca por `merge`, `extend`, `deepClone`, `set(obj, caminho` no código.
- [ ] Todo corpo passa por esquema que recusa campos a mais.
- [ ] `Map` ou `Object.create(null)` para dicionários com chave de fora.
- [ ] O `prova.mjs` como teste automático, esperando `undefined`.
- [ ] Dependências atualizadas.

O lado ofensivo tem [laboratórios próprios](https://portswigger.net/web-security/prototype-pollution).

> [!nao] Um recado sem efeito
>
> O exemplo acrescenta a palavra “oi” a um processo que termina em seguida. Rodou no Node 26. O artigo não mostra caminhos que mudam permissões.

> [!atencao] O teste de uma linha
>
> No console do Node da sua aplicação, na homologação, rode `Object.keys(Object.prototype)`. A resposta certa é uma lista vazia.

## Fontes

- [OWASP: prevenir poluição de protótipo](https://cheatsheetseries.owasp.org/cheatsheets/Prototype_Pollution_Prevention_Cheat_Sheet.html)
- [Node: `--disable-proto`](https://nodejs.org/api/cli.html#--disable-protomode)
