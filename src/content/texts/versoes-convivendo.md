> [!definicao]
>
> Lançar sem parar a loja significa ter a versão **velha** e a **nova** atendendo ao mesmo tempo. Elas trocam dados pelo banco, pelas filas e pelo navegador das pessoas, e precisam se entender nos **dois sentidos**.

> [!analogia] A troca de turno
>
> O pessoal da manhã e o da tarde se cruzam por meia hora no balcão. Se a turma da tarde trouxe uma **comanda nova**, com um campo "sem cebola", o cozinheiro da manhã precisa conseguir ler a parte que conhece, e não jogar a comanda fora.

```animacao
troca-de-turno-arq
```

## Os dois sentidos

```js sentidos.mjs
// v1: não conhece "observacao".  v2: conhece.
const v1Rigida   = (j) => { const p = JSON.parse(j); const extra = Object.keys(p).filter((k) => !["prato", "qtd"].includes(k)); if (extra.length) throw new Error(`campo desconhecido: ${extra}`); return `${p.qtd}x ${p.prato}`; };
const v1Tolerante = (j) => { const { prato, qtd } = JSON.parse(j); return `${qtd}x ${prato}`; };
const v2Exigente = (j) => { const p = JSON.parse(j); if (p.observacao === undefined) throw new Error("falta observacao"); return `${p.qtd}x ${p.prato} (${p.observacao})`; };
const v2Cuidadosa = (j) => { const { prato, qtd, observacao = "sem observação" } = JSON.parse(j); return `${qtd}x ${prato} (${observacao})`; };

const daV1 = '{"prato":"Feijoada","qtd":2}', daV2 = '{"prato":"Feijoada","qtd":2,"observacao":"sem couve"}';
const tenta = (f, j) => { try { return f(j); } catch (e) { return "ERRO: " + e.message; } };
console.log("nova lê o que a velha escreveu, exigente: ", tenta(v2Exigente, daV1));
console.log("nova lê o que a velha escreveu, cuidadosa:", tenta(v2Cuidadosa, daV1));
console.log("velha lê o que a nova escreveu, rígida:   ", tenta(v1Rigida, daV2));
console.log("velha lê o que a nova escreveu, tolerante:", tenta(v1Tolerante, daV2));
```

O resultado:

```text saída
nova lê o que a velha escreveu, exigente:  ERRO: falta observacao
nova lê o que a velha escreveu, cuidadosa: 2x Feijoada (sem observação)
velha lê o que a nova escreveu, rígida:    ERRO: campo desconhecido: observacao
velha lê o que a nova escreveu, tolerante: 2x Feijoada
```

O segundo sentido é o que se esquece. A versão velha **já está pronta e no ar**: ou ela nasceu tolerante, ou não há mais o que fazer. Por isso, a tolerância é um cuidado de sempre, e não do dia da migração.

## Onde as duas se encontram

| Lugar | Por quanto tempo |
| --- | --- |
| Entre as cópias do serviço | Minutos |
| Fila | Horas: há recados da velha esperando |
| Banco | Para sempre |
| Cache | Até vencer |
| Navegador aberto | Dias: a aba de ontem ainda roda o código velho |
| Aplicativo no celular | **Meses**: nem todos atualizam |

## Mudanças seguras e perigosas

```ramos
Vou mudar o formato. É seguro?
Acrescentar um campo opcional -> Sim
Tirar um campo -> Só depois que ninguém lê
Mudar o sentido de um campo -> Não: crie outro, com outro nome
Mudar de número para texto -> Não: crie outro
Um valor novo em uma lista, como situação "em análise" -> Cuidado: a velha sabe o que fazer com ele?
```

O terceiro é o mais perigoso de todos, porque **nada quebra**. `preco` era em reais e virou centavos: a marmita de R$ 32 aparece por R$ 3.200, sem um erro no log.

## Um valor que não conheço

```js valor.mjs
const TEXTOS = { aberto: "Estamos preparando", entregue: "Entregue!" };
const mostra = (situacao) => TEXTOS[situacao] ?? "Em andamento";  // a saída de emergência
console.log(["aberto", "em-analise", "entregue"].map(mostra).join(" | "));
```

O resultado:

```text saída
Estamos preparando | Em andamento | Entregue!
```

> [!sim] Teste as duas juntas
>
> Nos testes automáticos, suba a versão que está no ar e a que vai entrar, no mesmo banco, e faça um pedido por cada uma.

> [!nao] Voltar a versão e achar o banco mudado
>
> Depois de uma hora no ar, a nova já gravou coisas do jeito dela. A velha precisa saber ler, senão a volta quebra mais que a ida.

> [!atencao] Dê número ao que dura
>
> Para API usada por outras empresas, um número de versão explícito e uma data de fim anunciada valem mais que qualquer esperteza.
