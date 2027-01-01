> [!definicao]
>
> **Propriedade de parâmetro** é um atalho do TypeScript: ao pôr `public`, `private`, `protected` ou `readonly` antes de um parâmetro do construtor, o campo é **declarado e preenchido** ali mesmo.

> [!analogia] Preencher já no formulário
>
> Do jeito comprido, o cliente diz o código, alguém anota num papel e depois copia para a ficha. Do jeito curto, o papel **já é a ficha**: o que foi dito na entrada fica guardado. Menos cópia, menos chance de errar.

```animacao
papel-que-ja-e-ficha-ts
```

## Comprido e curto

```ts comprido.ts
class Caixa {
  readonly codigo: string
  peso: number

  constructor(codigo: string, peso: number) {
    this.codigo = codigo
    this.peso = peso
  }
}
```

```ts curto.ts
class Caixa {
  constructor(
    readonly codigo: string,
    public peso: number,
  ) {}
}

const caixa = new Caixa('A1', 4)
console.log(caixa.codigo, caixa.peso)
```

O resultado:

```text saída
A1 4
```

Os dois criam a mesma classe. O corpo vazio `{}` é obrigatório.

## Sem a palavra, nada acontece

Este é o engano típico. Sem `public` ou outra palavra, é um parâmetro comum, que some ao fim do construtor:

```ts esqueceu.ts
class Caixa {
  constructor(codigo: string, public peso: number) {}
}

console.log(new Caixa('A1', 4).codigo)
```

O resultado:

```text saída
esqueceu.ts:5:32 - error TS2339: Property 'codigo' does not exist on type 'Caixa'.

5 console.log(new Caixa('A1', 4).codigo)
                                 ~~~~~~
```

## O que é gerado

```bash
npx tsc curto.ts
```

```text saída
class Caixa {
    codigo;
    peso;
    constructor(codigo, peso) {
        this.codigo = codigo;
        this.peso = peso;
    }
}
```

O compilador **escreveu código** por você. Por isso o recurso entra no mesmo grupo do `enum`: não dá para só apagar. O Node.js recusa:

```text saída
SyntaxError [ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX]: TypeScript parameter property is not supported in strip-only mode
```

Com a opção `erasableSyntaxOnly`, o conferente avisa antes.

## Misturar com campos normais

```ts mistura.ts
class Doca {
  livre = true

  constructor(readonly numero: number) {
    console.log('Doca', this.numero, 'criada')
  }
}

const doca = new Doca(3)
console.log(doca.livre)
```

O resultado:

```text saída
Doca 3 criada
true
```

O valor já está em `this.numero` quando o corpo começa.

## Usar ou não?

```ramos
Onde este código vai rodar?
Angular ou NestJS -> Use, é o costume da casa
Vite, esbuild, tsx -> Pode usar
Direto no Node.js -> Não funciona, escreva os campos
Projeto novo, sem padrão -> Prefira os campos escritos
```

| A favor | Contra |
| --- | --- |
| Menos linhas | Os campos ficam escondidos na lista de parâmetros |
| Não repete nomes | Não funciona onde só se apagam tipos |
| Padrão em Angular e NestJS | Não existe em JavaScript |

> [!atencao] Não misture os dois para o mesmo campo
>
> Declarar `codigo` no alto **e** usar `public codigo` no construtor dá erro de nome repetido. Escolha um jeito por campo, e de preferência um só por projeto.
