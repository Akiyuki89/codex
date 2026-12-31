> [!definicao]
>
> **Orçamento de retentativas** é uma regra do tipo "só 10% do que eu mando pode ser repetição". Em dia comum, ninguém nota o limite. Em dia ruim, ele impede que a insistência triplique a carga.

> [!analogia] A sala do chefe
>
> O chefe está atrasado. Uma pessoa bate à porta, tudo bem. Mas trinta batem, voltam ao lugar e batem de novo **a cada minuto**. Agora ele atende a porta o dia todo e não termina nada. O combinado certo: só **três batidas por hora, da sala inteira**.

```animacao
porta-do-chefe-arq
```

## A multiplicação dos andares

```js andares.mjs
for (const tentativas of [1, 2, 3, 4]) {
  const linha = [1, 2, 3].map((andares) => `${andares} andar(es): ${tentativas ** andares}`).join("   ");
  console.log(`${tentativas} tentativa(s) por andar ->  ${linha}`);
}
```

```text um clique vira quantas chamadas ao último serviço
1 tentativa(s) por andar ->  1 andar(es): 1   2 andar(es): 1   3 andar(es): 1
2 tentativa(s) por andar ->  1 andar(es): 2   2 andar(es): 4   3 andar(es): 8
3 tentativa(s) por andar ->  1 andar(es): 3   2 andar(es): 9   3 andar(es): 27
4 tentativa(s) por andar ->  1 andar(es): 4   2 andar(es): 16   3 andar(es): 64
```

Três tentativas parecem modestas. Em três andares, são **27**. E isso acontece justo quando o serviço de baixo não dá conta nem de uma.

## O orçamento

Pense em um cofrinho. Cada chamada normal deposita um pouco; cada repetição gasta uma moeda inteira. Acabou a moeda, acabou a insistência.

```js orcamento.mjs
class Cofrinho {
  constructor(fracao, maximo) { this.fracao = fracao; this.maximo = maximo; this.saldo = maximo; }
  chamadaNormal() { this.saldo = Math.min(this.maximo, this.saldo + this.fracao); }
  podeRepetir() { if (this.saldo < 1) return false; this.saldo -= 1; return true; }
}

function dia(taxaDeErro, cofre) {
  let chamadas = 0;
  for (let i = 0; i < 1000; i++) {
    chamadas++; cofre?.chamadaNormal();
    let falhou = i % 100 < taxaDeErro * 100;
    for (let n = 0; falhou && n < 3; n++) { // até 3 repetições
      if (cofre && !cofre.podeRepetir()) break;
      chamadas++; falhou = taxaDeErro === 1; // no dia ruim, tudo falha
    }
  }
  return chamadas;
}
console.log("dia comum, 2% de erro, sem limite: ", dia(0.02), "chamadas");
console.log("dia comum, 2% de erro, com cofre:  ", dia(0.02, new Cofrinho(0.1, 10)), "chamadas");
console.log("dia ruim, 100% de erro, sem limite:", dia(1), "chamadas");
console.log("dia ruim, 100% de erro, com cofre: ", dia(1, new Cofrinho(0.1, 10)), "chamadas");
```

O resultado:

```text saída
dia comum, 2% de erro, sem limite:  1020 chamadas
dia comum, 2% de erro, com cofre:   1020 chamadas
dia ruim, 100% de erro, sem limite: 4000 chamadas
dia ruim, 100% de erro, com cofre:  1109 chamadas
```

No dia comum, os dois são **iguais**: toda falha teve a sua segunda chance. No dia ruim, sem limite, o serviço doente recebeu quatro vezes a carga. Com o cofre, uns 10% a mais.

## Onde repetir

```ramos
Quem deve tentar de novo?
O andar logo acima de quem falhou -> Sim: ele sabe qual cópia tentar em seguida
Os andares de cima -> Não: só repassam o erro
A pessoa, apertando o botão -> Vai acontecer: desligue o botão enquanto espera
```

Quem já repetiu pode avisar, com um campo na resposta: "não adianta tentar, já tentei". Os de cima leem e param.

> [!sim] Conte as repetições
>
> Um gráfico de "repetições por segundo" é um ótimo alarme: ele sobe antes de o serviço cair de vez.

> [!nao] Repetir em todas as camadas "por garantia"
>
> A biblioteca de HTTP repete, a de mensagens repete, o proxy repete e o seu código também. Descubra quantas camadas já fazem isso antes de somar mais uma.

> [!atencao] Já vem pronto em alguns lugares
>
> Proxies e service meshes têm orçamento de retentativas embutido. Se você usa um, configure nele e tire do código.
