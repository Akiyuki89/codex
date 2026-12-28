> [!definicao]
>
> Um **click ID** é um **código que a plataforma gera para aquele clique** e pendura no endereço da página. Quando a venda acontece, você devolve o código, e ela sabe **exatamente** qual anúncio trouxe a pessoa.

> [!analogia] O canhoto da chapelaria
>
> No teatro, você entrega o casaco e recebe um canhoto: **nº 418**. O número não diz nada sobre você nem sobre o casaco. Só a chapelaria sabe o que ele significa. Na saída, basta devolvê-lo, **do jeito que veio**. Quem rabisca o número volta para casa com frio.

```animacao
canhoto-da-chapelaria-trafego
```

## Os mais comuns

| Plataforma | Parâmetro no endereço |
| --- | --- |
| Google Ads | `gclid` |
| Google Ads, em parte dos cliques no iOS | `gbraid` e `wbraid` |
| Meta | `fbclid` |
| TikTok | `ttclid` |
| Microsoft Advertising | `msclkid` |
| LinkedIn | `li_fat_id` |

No Google, ele aparece quando a **codificação automática** (*auto-tagging*) está ligada. O `gbraid` e o `wbraid` nasceram em 2021, depois das regras de privacidade da Apple: eles apontam para a **campanha**, sem identificar uma pessoa. O Google liga o primeiro a conversões em aplicativo, e o segundo, a conversões em site.

## UTM ou click ID?

Os dois, porque respondem a pessoas diferentes:

| | UTM | Click ID |
| --- | --- | --- |
| Quem escreve | Você | A plataforma |
| Quem entende | Qualquer ferramenta | Só a plataforma |
| Quantos cliques cobre | Todos daquele link | Um |
| Serve para | Seu relatório | Ligar a venda ao clique |

## Capturar sem estragar

```ts capturar.ts
const conhecidos = ['gclid', 'gbraid', 'wbraid', 'fbclid', 'ttclid', 'msclkid', 'li_fat_id']

function capturar(endereco: string, agora: Date) {
  const parametros = new URL(endereco).searchParams
  const achados: Record<string, string> = {}
  for (const nome of conhecidos) {
    const valor = parametros.get(nome)
    if (valor && valor.length <= 500) achados[nome] = valor
  }
  return { ids: achados, capturadoEm: agora.toISOString() }
}

const chegada = 'https://loja.example/cafe?utm_source=google&gclid=Cj0KCQ_aB-9x&token=segredo'
console.log(capturar(chegada, new Date('2026-12-27T12:00:00Z')))
```

```bash
node capturar.ts
```

```text
{
  ids: { gclid: 'Cj0KCQ_aB-9x' },
  capturadoEm: '2026-12-27T12:00:00.000Z'
}
```

Três cuidados estão aí:

- **Lista fechada.** Só entram nomes conhecidos. O `token` do endereço ficou de fora.
- **Valor intacto.** Nada de `toLowerCase()`: em `Cj0KCQ`, maiúscula e minúscula importam.
- **Hora da captura.** As plataformas aceitam a venda só até certa distância do clique.

## Os cookies da Meta

O código da Meta guarda dois *cookies* no seu domínio:

- `_fbc`: o clique, no formato `fb.1.{hora}.{fbclid}`;
- `_fbp`: um número para aquele navegador.

Ao [enviar a compra pelo servidor](/conceitos/conversions-api-da-meta), eles vão junto, como estão.

## Quando usar

> [!sim] Venda que termina longe do site
>
> Boleto, telefone, loja física, contrato: guarde o click ID no cadastro e devolva quando a venda fechar.

> [!nao] Sem permissão
>
> Click ID guardado em *cookie* para publicidade depende da escolha da pessoa. Veja [LGPD](/conceitos/lgpd-no-trafego-pago) e [Consent Mode](/conceitos/consent-mode).

## O erro mais comum

Criar a coluna no banco com tamanho curto, como 50 caracteres. O valor é cortado **em silêncio**, e a plataforma recusa todos. Esses códigos crescem sem aviso. Use uma coluna de texto sem limite apertado.

> [!atencao] Não conte com ele para sempre
>
> Navegadores e bloqueadores removem alguns desses parâmetros, e a lista muda. Guarde a UTM e o click ID **juntos**: quando um some, o outro ainda conta metade da história.
