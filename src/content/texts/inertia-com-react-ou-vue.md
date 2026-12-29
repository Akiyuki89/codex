> [!definicao]
>
> O **Inertia** é a cola entre o Laravel e uma tela feita em React, Vue ou Svelte. O controlador escolhe o componente e entrega os dados. O site se comporta como um aplicativo, sem recarregar, e você não escreve uma API para ele.

> [!analogia] O trem de um trilho só
>
> Duas cidades: numa se fala PHP, na outra, JavaScript. O jeito comum é construir um **porto**: alfândega, contêiner, documentos dos dois lados. Mas se os únicos viajantes são vocês mesmos, um **trilho** resolve. O trem sai de uma e chega na outra. O porto só vale a pena quando vem navio de fora.

```animacao
trem-de-um-trilho-php
```

## Como fica o controlador

```php
class VitrineController extends Controller
{
    public function __invoke(Request $request): Response
    {
        return Inertia::render('Vitrine', [
            'flores' => Flor::orderBy('nome')->get(['id', 'nome', 'centavos']),
        ]);
    }
}
```

Parece um `view()`. Só que `'Vitrine'` é um arquivo React:

```js resources/js/pages/Vitrine.jsx
import { Link, useForm } from '@inertiajs/react'

export default function Vitrine({ flores }) {
  const { data, setData, post, processing, errors } = useForm({ nome: '' })

  return (
    <>
      <ul>
        {flores.map((f) => (
          <li key={f.id}><Link href={`/flores/${f.id}`}>{f.nome}</Link></li>
        ))}
      </ul>

      <form onSubmit={(e) => { e.preventDefault(); post('/flores') }}>
        <input value={data.nome} onChange={(e) => setData('nome', e.target.value)} />
        {errors.nome && <p>{errors.nome}</p>}
        <button disabled={processing}>Salvar</button>
      </form>
    </>
  )
}
```

A validação continua no Laravel, com o [Form Request](/conceitos/form-requests-no-laravel) de sempre. Os erros chegam em `errors`, prontos. O redirecionamento também funciona.

## O truque

A mesma rota responde de dois jeitos:

```bash saída
$ curl /    (a primeira visita)
<!DOCTYPE html>
<html lang="pt-BR">
<head></head>
<body><script data-page="app" type="application/json">{"component":"Vitrine","props":{"flores":[{"id":1,"nome":"rosa","centavos":550}]},"url":"\/","version":""}</script><div id="app"></div></body>
</html>

$ curl -H "X-Inertia: true" /    (ao clicar em um link)
{
    "component": "Vitrine",
    "props": {
        "flores": [
            {
                "id": 1,
                "nome": "rosa",
                "centavos": 550
            }
        ]
    },
    "url": "/"
}
```

Na primeira, uma página HTML com os dados dentro. Nas seguintes, só o nome do componente e os dados. O navegador troca o miolo e muda o endereço.

## Tudo que vai, aparece

Os dados estão ali, na página, para quem abrir o código-fonte. `Flor::all()` mandaria a coluna `custo_centavos`. Escolha as colunas ou use um [recurso](/conceitos/api-com-recursos-no-laravel).

Esconder um botão no React não protege nada. A permissão se confere no controlador.

## Só o que precisa

| Função | Para |
| --- | --- |
| `Inertia::defer(fn)` | A página abre, e o pedaço lento chega depois |
| `Inertia::optional(fn)` | Só quando o componente pedir |
| `Inertia::scroll(fn)` | Rolagem sem fim |
| Dados compartilhados | O que toda tela usa: o nome de quem entrou |

Os compartilhados ficam no middleware `HandleInertiaRequests`. Vão em **todas** as respostas: mantenha-os pequenos.

## A primeira página e o Google

Sem mais nada, o HTML inicial tem os dados, e nenhum texto visível até o JavaScript rodar. Para páginas públicas, ligue o **SSR**: um processo Node desenha o componente no servidor. Para um painel com login, não faz falta.

## Qual escolher

| | Blade | Livewire | Inertia | API separada |
| --- | --- | --- | --- | --- |
| Você escreve | PHP | PHP | PHP e JS | Dois projetos |
| Tela muito interativa | Não | Até certo ponto | Sim | Sim |
| Serve ao aplicativo do celular | Não | Não | Não | Sim |

E dá para misturar. Um site em Blade com um painel em Inertia é comum.

## O que fica

- [ ] Só mando os campos que a tela mostra.
- [ ] A permissão está no servidor.
- [ ] O pedaço lento usa `defer`.
- [ ] Páginas públicas têm SSR.

> [!nao] Preciso de TypeScript para as rotas?
>
> Ajuda. O *Wayfinder*, do próprio Laravel, gera funções a partir das suas rotas. Mudou o endereço no PHP, o JavaScript que o usava acusa erro.

> [!atencao] Lembre assim
>
> Um trilho entre as duas cidades. O porto, só quando vier navio de fora.
