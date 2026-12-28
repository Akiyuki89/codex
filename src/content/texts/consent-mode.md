> [!definicao]
>
> O **Consent Mode** é o **recado que o seu site dá às *tags* do Google** sobre o que a pessoa permitiu. Ele não mostra banner nem pede nada: só **transmite a resposta**.

> [!analogia] A plaquinha na maçaneta
>
> No hotel, você pendura **“não perturbe”** ou **“pode arrumar”**. A camareira lê e age. A plaquinha não decide por você, e ela só funciona se estiver na porta **antes** de a camareira passar. Pendurada ao meio-dia, a cama já foi arrumada.

```animacao
plaquinha-na-macaneta-trafego
```

## Os quatro sinais

| Sinal | Permite |
| --- | --- |
| `ad_storage` | Guardar e ler *cookies* de publicidade |
| `ad_user_data` | Enviar dados da pessoa ao Google para publicidade |
| `ad_personalization` | Usar os dados em anúncios personalizados |
| `analytics_storage` | Guardar e ler *cookies* de análise |

Os dois do meio chegaram na segunda versão, por isso se fala em “Consent Mode v2”.

## A ordem é tudo

```js consentimento.mjs
const dataLayer = []
function gtag() { dataLayer.push([...arguments]) }

gtag('consent', 'default', {
  ad_storage: 'denied', ad_user_data: 'denied',
  ad_personalization: 'denied', analytics_storage: 'denied',
  wait_for_update: 500,
})
gtag('config', 'AW-EXEMPLO')

function aoEscolher({ anuncios, analise }) {
  const s = (ok) => (ok ? 'granted' : 'denied')
  gtag('consent', 'update', {
    ad_storage: s(anuncios), ad_user_data: s(anuncios),
    ad_personalization: s(anuncios), analytics_storage: s(analise),
  })
}
aoEscolher({ anuncios: false, analise: true })

for (const [comando, tipo, valor] of dataLayer) {
  console.log(comando, tipo, valor ? JSON.stringify(valor) : '')
}
```

```bash
node consentimento.mjs
```

```text
consent default {"ad_storage":"denied","ad_user_data":"denied","ad_personalization":"denied","analytics_storage":"denied","wait_for_update":500}
config AW-EXEMPLO 
consent update {"ad_storage":"denied","ad_user_data":"denied","ad_personalization":"denied","analytics_storage":"granted"}
```

1. `default` nega tudo, **antes** de `config`.
2. `wait_for_update` espera meio segundo pelo banner, que às vezes carrega depois.
3. `update` informa a escolha, e vale também quando a pessoa **retira** a permissão.

Na próxima página, o `default` deve sair com a escolha guardada. No Google Tag Manager, existem funções próprias para isso (`setDefaultConsentState` e `updateConsentState`), usadas pelos modelos de banner.

## Básico ou avançado?

| | Básico | Avançado |
| --- | --- | --- |
| Antes da escolha | *Tags* bloqueadas | *Tags* carregam, com tudo negado |
| Quem recusou | **Nada** é enviado | Vão avisos **sem cookies** |
| O que o Google faz | Estima com um modelo geral | Estima com dados da própria conta |

Os avisos do modo avançado levam hora, navegador, página de origem e se havia click ID no endereço, sem gravar *cookies*. Eles alimentam as **conversões modeladas**, uma estimativa do que não foi visto.

Qual usar é decisão de **privacidade**, tomada com o jurídico. Na dúvida, o básico é o mais fácil de explicar a quem disse não.

## Quando usar

> [!sim] Site com tags do Google e banner
>
> Sem o sinal, o Google não sabe o que pode fazer. Em parte da Europa, ele exige o sinal para anúncios personalizados.

> [!nao] No lugar do banner
>
> O modo não coleta escolha nenhuma. Sozinho, ele só repete o padrão.

> [!nao] Para as outras plataformas
>
> Meta, TikTok e LinkedIn têm controles próprios. A escolha da pessoa vale para **todas**.

## O erro mais comum

Pôr o `default` **depois** da *tag*, ou deixar `granted` “só até instalar o banner”. A *tag* age em milissegundos. O primeiro aviso já saiu, e a escolha chega tarde.

> [!atencao] Teste as três respostas
>
> Aceite, recuse e feche o aviso sem escolher. Em cada caso, veja no modo de visualização do Tag Manager o estado dos quatro sinais **antes e depois**. Repita a cada troca de banner. Conferido na documentação do Google em 27/12/2026.
