> [!definicao]
>
> **Operadores** são funções que ficam **no caminho** do fluxo: transformam, filtram, esperam ou juntam valores. Você os encaixa com o método **`pipe()`**, e cada um recebe o que o anterior soltou.

> [!analogia] A linha do suco
>
> A laranja passa pela lavagem, pela **seleção**, que tira as ruins, e pelo **espremedor**, que a transforma em suco. Cada estação faz uma coisa só. Mudar a linha é trocar uma estação de lugar.

```animacao
linha-do-suco-angular
```

## Transformar e filtrar

```ts linha.ts
import { filter, map, of, tap } from 'rxjs';

of(12, -1, 30)
  .pipe(
    tap((kg) => console.log('leu', kg)),
    filter((kg) => kg > 0),
    map((kg) => `${kg} kg`),
  )
  .subscribe((texto) => console.log(texto));
```

```text Console
leu 12
12 kg
leu -1
leu 30
30 kg
```

Repare na ordem: cada valor **atravessa a linha inteira** antes do próximo entrar. Num array, o `filter` olharia todos primeiro.

O `map` e o `filter` fazem o que os métodos de [array](/conceitos/arrays-e-objetos) fazem. O **`tap`** só espia: ótimo para `console.log`, sem alterar nada.

> [!nao] `pipe` não assina
>
> Montar a linha não liga a máquina. Sem `subscribe`, nada passa por ela. E o `pipe` devolve um fluxo **novo**: chamá-lo e jogar o resultado fora não muda o original.

## Acumular

```ts acumular.ts
import { of, scan } from 'rxjs';

of(80, 45, 20)
  .pipe(scan((total, preco) => total + preco, 0))
  .subscribe((total) => console.log(total));
```

```text Console
80
125
145
```

O `scan` é um `reduce` que mostra **cada passo**, em vez de só o final.

## Esperar o sossego

```ts sossego.ts
import { concat, debounceTime, delay, distinctUntilChanged, of } from 'rxjs';

const digitacao$ = concat(of('p', 'pi', 'pip'), of('pip').pipe(delay(60)));

digitacao$
  .pipe(debounceTime(30), distinctUntilChanged())
  .subscribe((texto) => console.log('buscar', texto));
```

```text Console
buscar pip
```

**`debounceTime(30)`** só deixa passar quando houver 30 milissegundos de silêncio. **`distinctUntilChanged`** segura o valor igual ao anterior. Os dois juntos são a base de toda [busca enquanto se digita](/conceitos/busca-com-espera-no-angular).

## Juntar fontes

```ts juntar.ts
import { BehaviorSubject, combineLatest, forkJoin, map, of } from 'rxjs';

const especie$ = new BehaviorSubject('gato');
const idade$ = new BehaviorSubject(3);

combineLatest([especie$, idade$])
  .pipe(map(([especie, idade]) => `${especie} de ${idade} anos`))
  .subscribe((filtro) => console.log(filtro));

idade$.next(5);

forkJoin({ pet: of('Pipoca'), exames: of(2) }).subscribe((tudo) => console.log(tudo.pet, tudo.exames));
```

```text Console
gato de 3 anos
gato de 5 anos
Pipoca 2
```

| Função | Entrega | Use para |
| --- | --- | --- |
| `combineLatest` | A cada mudança, o último de todos | Filtros da tela |
| `forkJoin` | Uma vez, quando **todas terminam** | Várias chamadas HTTP juntas |
| `merge` | Tudo que vier, misturado | Eventos parecidos de lugares diferentes |
| `concat` | Uma fonte inteira, depois a outra | Passos em ordem |

> [!nao] `forkJoin` que nunca responde
>
> Se uma das fontes não completa, como um [Subject](/conceitos/subjects-no-angular), ele espera para sempre. Com HTTP funciona, porque cada chamada completa sozinha.

> [!nao] `combineLatest` calado
>
> Ele só fala depois que **cada** fonte tiver soltado o primeiro valor.

## Lidar com o erro

O **`catchError`** troca o erro por outro fluxo, e o **`retry`** assina de novo. Os dois aparecem em [erros de HTTP](/conceitos/erros-de-http-no-angular).

> [!atencao] Não decore a lista
>
> São mais de cem operadores. `map`, `filter`, `tap`, `switchMap`, `debounceTime`, `distinctUntilChanged` e `catchError` resolvem quase todo o trabalho de um projeto Angular.
