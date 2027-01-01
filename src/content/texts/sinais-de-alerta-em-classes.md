> [!definicao]
>
> **Sinais de alerta** (em inglês, *code smells*) são sintomas que aparecem **antes** de o código ficar impossível. Não são erros: o programa funciona. Eles avisam que a próxima mudança vai custar caro.

> [!analogia] O armário do corredor
>
> No começo, era o armário das vassouras. Depois entraram as ferramentas, o patinete e a árvore de Natal. Hoje, quem precisa de uma lâmpada tem medo de **abrir a porta**. Nenhum objeto, sozinho, foi o culpado.

```animacao
armario-do-corredor-js
```

## 1. A classe-deus

```js
class Sistema {
  calcularTotal() {}
  enviarEmail() {}
  desenharTela() {}
  conectarBanco() {}
  gerarRelatorio() {}
  // … mais 60
}
```

**Como reconhecer:** nome vago (`Sistema`, `Manager`, `Util`), centenas de linhas, todo mundo a importa e todo conflito no Git é nela.

**Primeiro passo:** ache um grupo de métodos que usam os **mesmos** campos e leve-os juntos para uma classe nova.

## 2. A herança profunda

```arvore
Base
└── Entidade
    └── Pessoa
        └── Funcionario
            └── Gerente
```

**Como reconhecer:** para saber o que `gerente.salvar()` faz, você abre cinco arquivos.

**Primeiro passo:** pergunte o que `Gerente` tem de diferente. Se é um **papel**, vire um campo: `funcionario.cargo`.

## 3. O método invejoso

```js inveja.js
class Cliente {
  constructor(rua, cidade) {
    this.endereco = { rua, cidade }
  }
}
class Entrega {
  etiqueta(cliente) {
    return `${cliente.endereco.rua}, ${cliente.endereco.cidade}`
  }
}
console.log(new Entrega().etiqueta(new Cliente('Rua A', 'Recife')))
```

O resultado:

```text saída
Rua A, Recife
```

`etiqueta` só mexe nos dados do **cliente**. Ela quer morar lá: `cliente.enderecoCompleto()`.

## 4. Mudança em cascata

Para acrescentar um tipo de sorvete você mexe em sete arquivos. O assunto "tipo de sorvete" está espalhado, e precisa de um lugar.

## 5. Grupos de dados inseparáveis

`rua, numero, bairro, cidade` aparecem juntos em oito funções. É um objeto `Endereco` pedindo para nascer.

| Sinal | Remédio comum |
| --- | --- |
| Classe enorme | Tirar um grupo de métodos |
| Herança funda | Composição |
| Método invejoso | Mudar de casa |
| `if (tipo === …)` repetido | Polimorfismo |
| Dados sempre juntos | Criar um objeto |

> [!atencao] Sinal não é sentença
>
> Uma classe de 400 linhas que ninguém toca há dois anos pode ficar. Invista onde o código **muda toda semana**. E só mexa com testes cobrindo o que já funciona.
