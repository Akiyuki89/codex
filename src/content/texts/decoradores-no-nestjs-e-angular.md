> [!definicao]
>
> **NestJS**, no servidor, e **Angular**, no navegador, usam decoradores para **descrever** o que cada classe é: "esta é uma rota", "esta é uma tela", "esta é uma peça que pode ser entregue a outras".

> [!analogia] Crachás na montagem de um evento
>
> Cada pessoa que chega recebe um crachá: "**SOM**", "**LUZ**", "**PORTARIA**". O crachá não faz o trabalho. Mas o organizador, olhando os crachás, sabe **quem vai para onde** e **quem precisa de quem**. O decorador é o crachá. O framework é o organizador.

```animacao
crachas-do-evento-ts
```

## Como se parece

```ts
@Injectable()
export class CaixasService {
  listar() {
    return ['A1', 'B2']
  }
}

@Controller('caixas')
export class CaixasController {
  constructor(private readonly caixas: CaixasService) {}

  @Get()
  listar() {
    return this.caixas.listar()
  }

  @Get(':codigo')
  ver(@Param('codigo') codigo: string) {
    return codigo
  }
}
```

Este trecho é de um projeto NestJS e serve para leitura: ele **não foi executado** aqui.

| Decorador | Diz ao framework |
| --- | --- |
| `@Injectable()` | Esta classe pode ser criada e entregue por você |
| `@Controller('caixas')` | Esta classe responde em `/caixas` |
| `@Get(':codigo')` | Este método responde a pedidos GET |
| `@Param('codigo')` | Ponha aqui este pedaço do endereço |

## Um mini framework

Para ver que não há mágica, aqui está a ideia em poucas linhas, com decoradores padrão:

```ts mini.ts
type Rota = { metodo: string; caminho: string }
const rotas: Rota[] = []
const prefixos = new Map<string, string>()

function Controller(prefixo: string) {
  return (_classe: unknown, contexto: ClassDecoratorContext) => {
    prefixos.set(String(contexto.name), prefixo)
  }
}

function Get(caminho = '') {
  return (_original: unknown, contexto: ClassMethodDecoratorContext) => {
    rotas.push({ metodo: String(contexto.name), caminho })
  }
}

@Controller('/caixas')
class Caixas {
  @Get()
  listar() {
    return ['A1', 'B2']
  }

  @Get('/pesadas')
  pesadas() {
    return ['B2']
  }
}

function responder(endereco: string) {
  const rota = rotas.find((r) => prefixos.get('Caixas') + r.caminho === endereco)
  if (!rota) return 'não encontrado'
  const caixas = new Caixas()
  return caixas[rota.metodo as 'listar' | 'pesadas']()
}

console.log(responder('/caixas'), responder('/caixas/pesadas'), responder('/motos'))
```

O resultado:

```text saída
[ 'A1', 'B2' ] [ 'B2' ] não encontrado
```

Os decoradores **só anotaram**. Quem trabalhou foi `responder`, lendo as anotações.

## Como o NestJS sabe o que entregar

No construtor está escrito `caixas: CaixasService`. Com `emitDecoratorMetadata`, essa informação **sobrevive** no JavaScript. O NestJS lê a lista, cria um `CaixasService` e o entrega.

Daí saem as duas confusões mais comuns:

- **Uma interface não funciona ali.** Ela some, e o NestJS não acha nada. Use uma classe, ou uma chave, com `@Inject('NOME')`.
- **`import type` também não.** Se a classe foi importada só como tipo, ela não existe quando o framework procura.

## E o Angular

```ts
@Component({
  selector: 'app-caixa',
  template: `<p>{{ codigo }}</p>`,
})
export class CaixaComponent {
  codigo = 'A1'
}
```

Aqui a diferença é grande: o compilador do **próprio Angular** lê `@Component` durante a construção e o **substitui** por código pronto. Em versões recentes, várias coisas que eram decoradores viraram funções comuns, como `input()` e `inject()`. Este trecho também não foi executado.

## Lendo um projeto novo

**Achou uma arroba desconhecida?**

```fluxo
Veja de onde ela é importada | Framework, biblioteca ou o próprio projeto
Leia a definição | F12 no editor
Pergunte: ela anota ou embrulha? | Anotar não muda o método
Procure quem lê a anotação | É lá que a coisa acontece
```

> [!atencao] Não copie o estilo para tudo
>
> Os decoradores fazem sentido quando há um **framework** lendo. Em um projeto sem isso, um objeto `{ caminho: '/caixas', tratar: listar }` é mais claro e mais curto de testar.
