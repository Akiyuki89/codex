> [!definicao]
>
> Uma **lista de IP** (*IP list*) é um conjunto de endereços guardado com **um nome**. Na regra você escreve `ip.src in $escritorio`, e não quinze números. Quando um endereço muda, você altera **a lista**, e todas as regras acompanham.

> [!analogia] A lista de convidados
>
> O buffet recebe **uma lista na entrada**, e não um recado por convidado. Entrou um primo de última hora? Escreve-se o nome na lista. O manobrista, a recepção e o salão consultam **a mesma folha**.

```animacao
lista-de-convidados-cloudflare
```

## Criando

No painel da **conta** (não do domínio), abra **Manage Account > Configurations > Lists** e crie uma lista do tipo **IP**. O nome aceita só letras minúsculas, números e `_`, com até 50 caracteres, e **não pode ser trocado depois**. Escolha bem.

Cada item é um destes:

| Item | Exemplo | Cobre |
| --- | --- | --- |
| Um endereço IPv4 | `203.0.113.7` | 1 endereço |
| Uma faixa | `203.0.113.0/24` | 256 endereços |
| Uma faixa IPv6 | `2001:db8:10::/48` | Uma rede inteira |

Cada um pode levar um comentário. Escreva **quem** é e **quando** entrou. Dá também para enviar um arquivo CSV; o envio **soma e atualiza**, e não apaga o que já estava.

## O que é o `/24`

O número depois da barra diz quantos bits do começo estão fixos. Quanto **menor**, **maior** a faixa. O Node sabe fazer essa conferência, e o exemplo mostra o que a regra faz por você:

```js lista.mjs
import { BlockList } from "node:net";

const escritorio = new BlockList();
escritorio.addAddress("198.51.100.20");
escritorio.addSubnet("203.0.113.0", 24);
escritorio.addSubnet("2001:db8:10::", 48, "ipv6");

for (const ip of ["198.51.100.20", "198.51.100.21", "203.0.113.200", "2001:db8:10:5::9"]) {
  const tipo = ip.includes(":") ? "ipv6" : "ipv4";
  console.log(ip.padEnd(18), escritorio.check(ip, tipo) ? "está na lista" : "fora");
}
for (const n of [32, 24, 16]) console.log(`/${n} =`, 2 ** (32 - n), "endereços");
```

O resultado:

```text saída
198.51.100.20      está na lista
198.51.100.21      fora
203.0.113.200      está na lista
2001:db8:10:5::9   está na lista
/32 = 1 endereços
/24 = 256 endereços
/16 = 65536 endereços
```

Um `/16` escrito por engano libera **65 mil** vizinhos que você não conhece.

## Usando na regra

| Quero | Expressão |
| --- | --- |
| Painel só para a lista | `starts_with(http.request.uri.path, "/admin") and not ip.src in $escritorio` |
| Barrar quem está na lista | `ip.src in $bloqueados` |
| Lista pequena, sem criar nada | `ip.src in {198.51.100.20 203.0.113.0/24}` |

A última forma guarda os números **dentro da regra**. Serve para dois ou três. Com mais do que isso, ou quando a mesma relação aparece em duas regras, crie a lista.

As mesmas listas funcionam em regras de cache, de redirecionamento e de cabeçalho.

## O que há em cada plano

Pela documentação de dezembro de 2026:

| Tipo | Free, Pro e Business | Enterprise |
| --- | --- | --- |
| Lista de IP | Sim | Sim |
| Lista de nomes de site | Não | Sim |
| Lista de ASN (redes de operadora) | Não | Sim |
| Listas prontas da Cloudflare | Não | Sim |

As **listas prontas** (*Managed IP Lists*) reúnem proxies abertos, VPNs, robôs e máquinas infectadas, com nomes como `$cf.open_proxies`. A quantidade de listas e de itens muda com o plano; confira a página oficial antes de planejar uma lista enorme.

## E as "IP Access Rules"?

São um recurso **antigo**, ainda disponível em todos os planos, que libera ou barra um IP com um clique. A própria documentação recomenda usar regras próprias com listas. O motivo principal: um "allow" ali **pula** as regras próprias, o limite de pedidos e as regras gerenciadas, tudo de uma vez.

> [!nao] IP não é identidade
>
> O endereço da sua casa muda sozinho. O do celular é dividido com milhares de pessoas. Lista de IP serve bem para **escritório com IP fixo** e para servidor de parceiro. Para gente, use login: o [Cloudflare Access](/conceitos/cloudflare-access) resolve.

> [!atencao] Lista sem dono vira porta aberta
>
> Aquele IP liberado para um fornecedor em 2024 pode hoje ser de outra empresa. Marque no calendário uma revisão a cada três meses e apague o que ninguém reconhece.
