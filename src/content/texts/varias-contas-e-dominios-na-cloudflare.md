> [!definicao]
>
> Uma **conta** da Cloudflare guarda domínios, Workers, membros e a cobrança. Cada **domínio** (zona) tem suas próprias regras e o próprio plano. A pergunta deste artigo é quando pôr tudo numa conta e quando separar.

> [!analogia] As gavetas da cômoda
>
> Meias numa gaveta, camisetas em outra: a mesma cômoda, a mesma casa. Mas a roupa do **vizinho** não vai na sua cômoda, mesmo que você lave para ele. No dia em que ele se mudar, ninguém quer separar meia por meia.

```animacao
gavetas-da-comoda-cloudflare
```

## A regra do dono

```ramos
De quem é o domínio?
Meu, tudo da mesma empresa -> uma conta, vários domínios
De um cliente -> a conta é dele, e você entra como membro
Da mesma empresa, com orçamentos separados -> uma conta por área
Teste e produção críticos -> contas separadas valem o trabalho
```

O segundo galho evita a briga mais comum entre agência e cliente. Se o domínio está na conta da agência, o cliente depende dela para sair, e a agência responde pela conta que o cliente não pagou.

## O que cada nível separa

| | Conta | Domínio |
| --- | --- | --- |
| Membros | sim | por escopo, dentro da conta |
| Cobrança | sim, uma fatura | cada um com o seu plano |
| Limite de uso de Workers | dividido por todos | não separa |
| WAF, cache, DNS | alguns itens de conta | sim, cada um os seus |
| Auditoria | sim | filtro |

A terceira linha surpreende. O limite grátis de pedidos de Workers é **da conta**. Um projeto de brincadeira pode gastar a cota do projeto sério.

## Tornar cinquenta domínios iguais

Vários domínios com as mesmas regras, mantidos no clique, ficam diferentes em um mês. Escreva a regra **uma vez** e aplique a todos, com [Terraform](/conceitos/terraform-com-cloudflare) ou [Pulumi](/conceitos/pulumi-com-cloudflare). Antes disso, vale medir a bagunça. Este script compara configurações (inventadas) com um modelo:

```js compara.mjs
const modelo = { ssl: "strict", sempre_https: true, tls_minimo: "1.2", hsts: true };
const dominios = {
  "loja.exemplo.com.br": { ssl: "strict", sempre_https: true, tls_minimo: "1.2", hsts: true },
  "blog.exemplo.com.br": { ssl: "full", sempre_https: true, tls_minimo: "1.0", hsts: true },
  "evento2023.exemplo.com.br": { ssl: "flexible", sempre_https: false, tls_minimo: "1.0", hsts: false },
};
let iguais = 0;
for (const [nome, atual] of Object.entries(dominios)) {
  const fora = Object.keys(modelo).filter((k) => atual[k] !== modelo[k]);
  if (!fora.length) { iguais++; continue; }
  console.log(`${nome}: ${fora.map((k) => `${k} é ${atual[k]}, devia ser ${modelo[k]}`).join("; ")}`);
}
console.log(`${iguais} de ${Object.keys(dominios).length} seguem o modelo`);
```

```text quem está fora do padrão
blog.exemplo.com.br: ssl é full, devia ser strict; tls_minimo é 1.0, devia ser 1.2
evento2023.exemplo.com.br: ssl é flexible, devia ser strict; sempre_https é false, devia ser 
true; tls_minimo é 1.0, devia ser 1.2; hsts é false, devia ser true
1 de 3 seguem o modelo
```

O domínio de um evento de 2023, esquecido, é sempre o pior da lista. É também o que ninguém vigia.

## Mudar um domínio de conta

Não existe um botão "mover". Segundo a documentação, você **adiciona o domínio na conta nova e troca os nameservers**:

**A mudança, sem susto**

```fluxo
Exporte o DNS da conta antiga e anote regras e certificados
Desligue o DNSSEC e espere o prazo do TTL
Adicione o domínio na conta nova e importe o DNS
Recrie regras, túneis e Workers
Troque os nameservers no registrador
Só depois de ativo, cancele os planos da conta antiga
```

> [!nao] DNSSEC primeiro
>
> Trocar de conta com o DNSSEC ligado deixa o domínio **fora do ar** para muita gente: a assinatura antiga não combina com a nova. Desligue antes e religue no fim.

Se o domínio está **registrado** na própria Cloudflare, a mudança do registro entre contas segue um pedido à parte.

## Contas extras e Organizations

Em dezembro de 2026, quem era Super Administrator de uma conta com mais de sete dias podia criar até **cinco** contas gratuitas adicionais. O mesmo login enxerga todas e troca entre elas no painel.

Para empresas grandes e parceiros, existe o **Organizations**: um nível acima, que junta várias contas, com membros e políticas em comum. Estava disponível para clientes Enterprise e parceiros.

## Faxina de domínios

Uma vez por ano, liste os domínios e pergunte de cada um: quem é o dono, até quando está pago, para onde aponta. Domínio esquecido que aponta para um serviço cancelado pode ser **tomado** por outra pessoa. O [Security Center](/conceitos/security-center-da-cloudflare) avisa de registros assim.

> [!atencao] Quem é o dono?
>
> Dono diferente, conta diferente. Mesmo dono, uma conta e regras escritas em código.
