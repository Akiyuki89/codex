> [!definicao]
>
> **Tráfego inválido** é todo clique ou visualização que **não vem de interesse real**: dedo que escorregou, robô, ou alguém ganhando dinheiro com isso.

> [!analogia] A campainha e a correria
>
> A campainha toca, você enxuga a mão, desce a escada, abre. **Ninguém.** Só a risada na esquina. Uma vez é graça. Vinte vezes por dia, você para de atender. E é aí que o carteiro bate com a encomenda. O estrago não foi a campainha: foi deixar de **confiar nela**.

```animacao
campainha-e-correria-trafego
```

## Os três tipos

| Tipo | Exemplo | Reação |
| --- | --- | --- |
| **Acidente** | Botão colado no anúncio, clique duplo | Rever posicionamentos |
| **Robô comum** | Buscadores, monitoramento, cópia de preço | A maioria já é filtrada |
| **Fraude** | Site que simula visitas para receber, formulário preenchido em massa | Investigar e denunciar |

O concorrente que clica o dia inteiro existe, e é bem menos comum do que se imagina.

## O que a plataforma faz

O Google **não cobra** pelos cliques que identifica como inválidos. Quando descobre depois da fatura, concede **crédito**, nos casos em que é possível. A visão geral da conta tem um cartão de **tráfego inválido**, e há uma coluna de **cliques inválidos** para as campanhas. As outras plataformas têm filtros parecidos, com menos detalhes.

Não se paga pelo que foi filtrado. O que interessa é o que **passou**.

## Procurar nos seus dados

Um sinal sozinho engana. O programa soma pontos e separa para uma pessoa olhar:

```js suspeitos.mjs
const envios = [
  { lead: 'ana@mail.example', segundos: 48, armadilha: '', ip: '203.0.113.5', site: 'receitas.example' },
  { lead: 'x91k@mail.example', segundos: 1, armadilha: 'http://spam', ip: '198.51.100.7', site: 'jogos.example' },
  { lead: 'x92k@mail.example', segundos: 1, armadilha: '', ip: '198.51.100.7', site: 'jogos.example' },
  { lead: 'x93k@mail.example', segundos: 2, armadilha: '', ip: '198.51.100.7', site: 'jogos.example' },
  { lead: 'rui@mail.example', segundos: 35, armadilha: '', ip: '192.0.2.10', site: 'receitas.example' },
  { lead: 'lia@mail.example', segundos: 61, armadilha: '', ip: '192.0.2.10', site: 'receitas.example' },
  { lead: 'edu@mail.example', segundos: 40, armadilha: '', ip: '192.0.2.10', site: 'receitas.example' },
]
const porIp = Object.groupBy(envios, (e) => e.ip)

for (const e of envios) {
  const sinais = []
  if (e.segundos < 3) sinais.push([2, 'rápido demais'])
  if (e.armadilha) sinais.push([3, 'preencheu campo oculto'])
  if (porIp[e.ip].length >= 3) sinais.push([1, 'mesmo IP'])
  const pontos = sinais.reduce((s, [p]) => s + p, 0)
  console.log(e.lead.padEnd(18), pontos, pontos >= 3 ? 'revisar' : 'segue  ', sinais.map(([, nome]) => nome).join(', '))
}
```

```bash
node suspeitos.mjs
```

```text
ana@mail.example   0 segue   
x91k@mail.example  6 revisar rápido demais, preencheu campo oculto, mesmo IP
x92k@mail.example  3 revisar rápido demais, mesmo IP
x93k@mail.example  3 revisar rápido demais, mesmo IP
rui@mail.example   1 segue   mesmo IP
lia@mail.example   1 segue   mesmo IP
edu@mail.example   1 segue   mesmo IP
```

Rui, Lia e Edu têm o **mesmo IP** e são pessoas de verdade, no mesmo escritório. Operadoras de celular também dividem endereços entre muita gente. Bloquear por IP teria recusado três clientes.

O **campo oculto** (*honeypot*) fica invisível para pessoas. Diga aos leitores de tela que o ignorem, com `aria-hidden="true"` e `tabindex="-1"`, e desligue o preenchimento automático nele.

## O que fazer

- [ ] **Excluir** o site ou aplicativo que só traz visitas de um segundo.
- [ ] Proteger o formulário no **servidor**, com limite de envios.
- [ ] Confirmar e-mail ou telefone antes de contar como lead bom.
- [ ] Mandar à plataforma o lead **qualificado**, e não todo envio.
- [ ] Denunciar com datas, campanhas e registros.

O quarto item é o que mais muda o resultado. Se cada robô conta como conversão, o lance automático aprende a **buscar mais robôs**.

## Nem tudo que não vende é fraude

| Você vê | Antes de culpar robôs |
| --- | --- |
| Muitos cliques, nenhuma visita | A página demora ou a medição falhou |
| Visita de um segundo | O anúncio promete outra coisa |
| Leads que não atendem | Formulário curto demais, retorno lento |

## Quando pagar por uma ferramenta

> [!sim] Verba alta em sites e aplicativos de terceiros
>
> A economia pode pagar a conta. Peça um teste.

> [!nao] Verba pequena, só na busca
>
> Exclusões e um formulário protegido bastam.

## O erro mais comum

Encher a lista de IPs bloqueados **à mão**, todo dia. Robô troca de endereço em segundos. Você passa a manhã correndo atrás da campainha.

> [!atencao] Nunca revide
>
> Clicar nos anúncios de outra empresa, pessoalmente ou com programa, é fraude. Junte os registros e use os canais oficiais.
