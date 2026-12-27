> [!definicao]
>
> Uma conta de anúncios tem **cartão cadastrado, dados de clientes e permissão para falar em nome da marca**. Protegê-la é decidir **quem entra, com que poder e por quanto tempo**.

> [!analogia] A joalheria
>
> O dono tem a chave do cofre. A gerente também, porque o dono viaja. A vendedora abre a vitrine, e só. O rapaz da limpeza entra com alguém. Na saída de um funcionário, **o segredo muda no mesmo dia**. Ninguém acha isso ofensivo. E ninguém guarda a única chave do cofre com o primo que ajudou na inauguração.

```animacao
joalheria-e-chaves-trafego
```

## Quem é dono

O problema mais comum não é invasão. É a conta criada no **e-mail pessoal** de alguém que foi embora, ou pela agência, em nome **dela**. Quando a relação acaba, vai junto o histórico, o público e o pixel.

```arvore
empresa/                       # e-mail do domínio da empresa
├── portfolio-meta/            # página, conta, pixel, catálogo
├── conta-google-ads/
├── google-tag-manager/
├── merchant-center/
└── dominio-e-pagamento/       # no CNPJ, com dois responsáveis
```

A agência entra como **parceira** na Meta e pela **conta de administrador** no Google. Ela trabalha normalmente, e o vínculo se desfaz com um clique.

## Qual acesso dar

| Quem | Acesso no Google Ads |
| --- | --- |
| Dois responsáveis da empresa | Administrador |
| Quem cria campanhas | Padrão |
| Direção que só acompanha | Somente leitura |
| Financeiro | Faturamento |
| Quem recebe relatórios | Somente e-mail |

Só o administrador convida e remove pessoas. Por isso são dois: um só deixa a empresa **trancada do lado de fora** no dia em que ele perde o celular. A ideia de dar só o necessário se chama **menor privilégio**.

## Revisão mensal automática

Exporte a lista de acessos e compare com quem trabalha hoje:

```js acessos.mjs
const equipe = new Set(['ana@graocedo.example', 'rui@graocedo.example', 'gestor@agencia.example'])
const acessos = [
  { email: 'ana@graocedo.example', papel: 'admin', duasEtapas: true, ultimoUso: 3 },
  { email: 'rui@graocedo.example', papel: 'padrao', duasEtapas: false, ultimoUso: 1 },
  { email: 'gestor@agencia.example', papel: 'padrao', duasEtapas: true, ultimoUso: 120 },
  { email: 'bia.antiga@mail.example', papel: 'admin', duasEtapas: true, ultimoUso: 200 },
]

for (const a of acessos) {
  const avisos = []
  if (!equipe.has(a.email)) avisos.push('REMOVER: não está na equipe')
  if (!a.duasEtapas) avisos.push('ligar duas etapas')
  if (a.ultimoUso > 90) avisos.push('sem uso há mais de 90 dias')
  console.log(a.email.padEnd(25), avisos.join('; ') || 'certo')
}
const admins = acessos.filter((a) => a.papel === 'admin' && equipe.has(a.email)).length
console.log(admins < 2 ? `atenção: só ${admins} administrador ativo` : 'administradores: certo')
```

```bash
node acessos.mjs
```

```text
ana@graocedo.example      certo
rui@graocedo.example      ligar duas etapas
gestor@agencia.example    sem uso há mais de 90 dias
bia.antiga@mail.example   REMOVER: não está na equipe; sem uso há mais de 90 dias
atenção: só 1 administrador ativo
```

Bia saiu há meses e continuava **administradora**. E, sem ela, sobra um só: a joalheria está com uma chave única.

## Como as contas são roubadas

- **E-mail falso** da plataforma: “sua página será removida em 24 horas”. O link leva a uma tela copiada.
- **Arquivo da falsa agência**: “segue o briefing”, e o anexo rouba a sessão do navegador, sem precisar da senha.
- **Extensão** de navegador que promete relatórios.
- **Senha repetida** num site que vazou.

Regra que evita quase tudo: **nunca entre pelo link do e-mail**. Digite o endereço e veja se o aviso existe lá dentro.

## Se aconteceu

**A primeira hora**

```fluxo
Pause as campanhas e avise o banco do cartão.
Remova acessos desconhecidos e encerre todas as sessões.
Troque a senha do e-mail primeiro, depois das contas.
Fotografe tudo: acessos, gastos, horários.
Abra o chamado de conta comprometida na plataforma.
Verifique se dados de clientes vazaram e chame o responsável pela LGPD.
```

O e-mail vem primeiro porque ele **redefine a senha de todo o resto**.

## Proteções que custam pouco

- [ ] Duas etapas com aplicativo ou chave física. SMS é melhor do que nada.
- [ ] Limite de gasto na conta e no cartão.
- [ ] Alerta para novo administrador e para gasto fora do normal.
- [ ] Um perfil do navegador só para as contas, sem extensões.
- [ ] Gerenciador de senhas. Nada de senha em planilha ou no grupo.

## O erro mais comum

Dar “administrador” a todos **porque é mais rápido**. Uma pessoa clica no e-mail errado, e o invasor ganha o poder de remover você.

> [!atencao] Faça a saída antes da despedida
>
> Escreva hoje a lista do que remover quando alguém sai: anúncios, *tags*, catálogo, domínio, análise, grupo de mensagens. No dia, são cinco minutos. Sem a lista, alguém sempre esquece o Tag Manager, que roda [código no site](/conceitos/google-tag-manager-e-ga4).
