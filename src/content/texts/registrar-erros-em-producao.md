> [!definicao]
>
> **Registrar erros em produção** é enviar para um lugar seu o que quebrou **no computador dos outros**, com informação suficiente para reproduzir.

> [!analogia] O livro de ocorrências
>
> "Quebrou" não ajuda. "**Às 15h, na máquina 2, com a calda quente, a alavanca travou**" ajuda. E se a mesma alavanca trava cem vezes, anote **uma vez, com um risquinho** a cada repetição, em vez de cem páginas iguais.

```animacao
livro-de-ocorrencias-js
```

## Um registrador pequeno

```html registrar.html
<button>Pagar</button>
<script>
  const VERSAO = '2.4.1'
  const vistos = new Map()

  function registrar(erro, extra = {}) {
    const chave = `${erro.name}: ${erro.message}`
    const vezes = (vistos.get(chave) ?? 0) + 1
    vistos.set(chave, vezes)
    if (vezes > 3) return   // não inunda o servidor

    const corpo = JSON.stringify({
      nome: erro.name,
      mensagem: erro.message,
      pilha: erro.stack,
      causa: erro.cause?.message,
      pagina: location.pathname,
      versao: VERSAO,
      ...extra,
    })
    fetch('/api/erros', { method: 'POST', body: corpo, keepalive: true }).catch(() => {})
  }

  document.querySelector('button').addEventListener('click', () => {
    try {
      throw new TypeError('total não é um número', { cause: new Error('veio vazio') })
    } catch (erro) {
      registrar(erro, { acao: 'pagar' })
    }
  })
</script>
```

```text saída
cinco cliques, enviados: 3
{
  nome: 'TypeError',
  mensagem: 'total não é um número',
  causa: 'veio vazio',
  pagina: '/registrar.html',
  versao: '2.4.1',
  acao: 'pagar'
}
```

O `keepalive` deixa o envio terminar mesmo se a pessoa fechar a página. E o `.catch(() => {})` é um dos poucos vazios justificados: se o registro falhar, não há a quem avisar.

## O que não pode faltar

| Informação | Responde |
| --- | --- |
| Versão do site | Já foi corrigido? |
| Pilha e source map | Em que linha do **meu** código? |
| Página e ação | O que a pessoa fazia? |
| Navegador e tela | Acontece só no celular? |
| Quantas pessoas | É urgente? |

## Pronto ou feito em casa

Serviços como Sentry, Rollbar e Bugsnag agrupam, avisam e mostram o que veio antes do erro. Ferramentas de observabilidade, como OpenTelemetry com Grafana, fazem parte disso. O pequeno registrador acima serve para entender a ideia, ou para projetos pequenos.

> [!nao] O que é ruído?
>
> Extensões do navegador, robôs e conexões que caem geram erros que não são seus. Filtre os que vêm de `chrome-extension://` e os `AbortError`.

> [!atencao] O erro pode levar um segredo
>
> Uma mensagem como `login falhou para leo@exemplo.com, senha 1234` vai parar no painel que dez pessoas veem. Limpe antes de enviar: nada de senha, token, cartão ou documento. Dados pessoais têm regras na **LGPD**, inclusive dentro de registros.
