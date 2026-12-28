> [!definicao]
>
> O **endereço IP** diz **para onde mandar a resposta** na internet. Um **proxy** faz pedidos **no seu lugar**. Uma **VPN** leva o seu tráfego por um **caminho cifrado** até outra rede.

> [!analogia] O endereço no envelope
>
> Para receber resposta, a carta precisa de um **endereço de retorno**: é o IP. Se você pede ao despachante que envie por você, volta o endereço **dele**: é o proxy. Se a carta vai dentro de um tubo lacrado até a matriz e sai de lá, o caminho fica protegido e o endereço é o **da matriz**: é a VPN. Nenhum dos três é errado. Errado seria assinar com o nome de outro.

```animacao
endereco-no-envelope-trafego
```

## Lado a lado

| | Proxy | VPN |
| --- | --- | --- |
| O que cobre | Um programa ou site | O aparelho todo, em geral |
| Cifra o caminho? | Nem sempre | Sim, até o servidor da VPN |
| Quem vê o seu tráfego | O dono do proxy | O dono da VPN |
| Bom para | Testes, filtros da empresa | Trabalho remoto, rede do café |

A terceira linha é a mais importante: você **troca de olheiro**, e não elimina o olheiro. VPN grátis precisa ganhar dinheiro de algum jeito.

## Usos legítimos numa equipe de anúncios

| Necessidade | Solução |
| --- | --- |
| Todos acessam por um endereço conhecido | VPN da empresa, com **IP fixo** |
| Trabalhar do aeroporto | VPN da empresa |
| Ver a loja como um cliente de Portugal | Proxy de teste daquele país |
| Conferir o anúncio em outra cidade | **Ferramenta de prévia** da própria plataforma |

A última é a menos conhecida. O Google Ads tem uma prévia que mostra o resultado por local e aparelho, **sem gastar impressão** e sem VPN nenhuma.

## Ler o IP certo no seu servidor

Quando o seu site está atrás de um proxy ou de uma CDN, o servidor vê o IP **do intermediário**. O endereço da pessoa vem no cabeçalho `X-Forwarded-For`, que qualquer um pode falsificar. Só acredite nele quando o pedido vier do **seu** proxy:

```js ip.mjs
const meusProxies = new Set(['10.0.0.5'])

function ipDoVisitante(conexao, cabecalho) {
  if (!meusProxies.has(conexao) || !cabecalho) return conexao
  const caminho = cabecalho.split(',').map((ip) => ip.trim())
  return caminho.findLast((ip) => !meusProxies.has(ip)) ?? conexao
}

console.log(ipDoVisitante('10.0.0.5', '203.0.113.7'))
console.log(ipDoVisitante('10.0.0.5', '1.2.3.4, 203.0.113.7'))
console.log(ipDoVisitante('198.51.100.9', '203.0.113.7'))
```

```bash
node ip.mjs
```

```text
203.0.113.7
203.0.113.7
198.51.100.9
```

Na segunda linha, a pessoa mandou um `1.2.3.4` falso, e o código ficou com o endereço que **o proxy da loja** viu. Na terceira, o pedido não passou pelo proxy, então o cabeçalho foi ignorado. Isso importa para limitar abusos e enviar o IP certo à [Conversions API](/conceitos/conversions-api-da-meta), quando há permissão.

## VPN derruba a conta?

Trocar de rede uma vez não costuma derrubar ninguém. Gente viaja. O que chama atenção é o **conjunto**: país novo, aparelho novo, administrador novo e verba nova no mesmo dia. Se a equipe usa VPN, use **sempre a mesma saída**, da empresa.

## Onde passa do limite

> [!nao] Mudar de endereço para parecer outra pessoa
>
> Depois de uma suspensão, é [contornar a decisão](/conceitos/contingencia-castle).

> [!nao] Clicar nos próprios anúncios por outros endereços
>
> É [tráfego inválido](/conceitos/trafego-invalido).

> [!nao] Proxy residencial barato
>
> Muitos usam a internet de pessoas que **não sabem** que emprestaram a rede. Você vira parte do problema.

## O erro mais comum

Bloquear no site **todo** visitante com VPN para “evitar robô”. Muita gente comum e muita empresa usam. Você recusa clientes, e os robôs trocam de endereço.

> [!atencao] IP é dado de alguém
>
> Ligado a uma pessoa, ele entra na [LGPD](/conceitos/lgpd-no-trafego-pago). Defina por quanto tempo guarda os registros de acesso e por quê, e não mande esse campo a todas as ferramentas só porque ele existe.
