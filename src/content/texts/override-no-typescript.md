> [!definicao]
>
> **`override`** é uma palavra escrita antes de um método da classe filha. Ela afirma: "**estou substituindo** um método da mãe". O conferente verifica se a mãe tem mesmo um método com aquele nome.

> [!analogia] "Esta regra substitui a 12"
>
> A filial recebe o manual da matriz e escreve as próprias regras. Uma delas diz: "**substitui a regra 12** da matriz". Um dia a matriz renumera tudo, e a 12 vira 15. Sem o aviso, a filial teria duas regras em conflito sem saber. Com ele, alguém percebe: "não existe mais regra 12 para substituir".

```animacao
substitui-a-regra-doze-ts
```

## O erro silencioso

A mãe tinha um método `calcular`. Alguém mudou o nome para `calcularFrete`. A filha não soube:

```ts silencio.ts
class Transporte {
  calcularFrete(peso: number) {
    return peso * 3
  }
}

class Moto extends Transporte {
  calcular(peso: number) {
    return peso * 2
  }
}

console.log(new Moto().calcularFrete(10))
```

O resultado:

```text saída
30
```

Era para dar 20. O método da filha virou um **método novo** que ninguém chama, e nenhum aviso apareceu.

Com a palavra:

```ts avisado.ts
class Transporte {
  calcularFrete(peso: number) {
    return peso * 3
  }
}

class Moto extends Transporte {
  override calcular(peso: number) {
    return peso * 2
  }
}
```

O resultado:

```text saída
avisado.ts:8:12 - error TS4113: This member cannot have an 'override' modifier because it is not declared in the base class 'Transporte'.

8   override calcular(peso: number) {
             ~~~~~~~~
```

## Tornar obrigatória

A palavra só ajuda se for usada. A opção `noImplicitOverride` cobra:

```ts obrigatoria.ts
class Transporte {
  calcularFrete(peso: number) {
    return peso * 3
  }
}

class Moto extends Transporte {
  calcularFrete(peso: number) {
    return peso * 2
  }
}
```

```bash
npx tsc --noEmit --noImplicitOverride obrigatoria.ts
```

```text saída
obrigatoria.ts:8:3 - error TS4114: This member must have an 'override' modifier because it overrides a member in the base class 'Transporte'.

8   calcularFrete(peso: number) {
    ~~~~~~~~~~~~~
```

Isso protege também do contrário: você cria um método na filha, sem saber que a mãe **já tinha** um com aquele nome.

| Situação | Sem a opção | Com a opção |
| --- | --- | --- |
| Substituiu e escreveu `override` | Certo | Certo |
| Substituiu e não escreveu | Passa calado | Erro |
| Escreveu, e a mãe não tem | Erro | Erro |

## Campos também

```ts campo.ts
class Transporte {
  limite = 1000
}

class Moto extends Transporte {
  override limite = 30
}

console.log(new Moto().limite)
```

O resultado:

```text saída
30
```

## A palavra some

`override` só existe na conferência: no JavaScript gerado, ela desaparece. Não muda o comportamento nem deixa nada mais lento.

Quem vem de Java conhece o `@Override`, que tem a mesma função. Quem vem de C# deve notar uma diferença: aqui a mãe **não precisa** marcar o método como `virtual`. Todo método pode ser substituído.

## Ligando em um projeto existente

**Sem dor**

```fluxo
Ligue noImplicitOverride | O conferente lista os métodos sem a palavra
Use a correção do editor | Ela escreve override por você
Olhe os que sobraram | Podem ser substituições por acidente
```

> [!atencao] override não chama o da mãe
>
> Ele substitui por completo. Se você quer **acrescentar** ao comportamento antigo, chame `super.calcularFrete(peso)` dentro do método.
