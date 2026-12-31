> [!definicao]
>
> O **Cloudflare Mesh** cria uma **rede particular** entre os seus aparelhos, estejam onde estiverem. Cada um ganha um **IP só dele** e fala com os outros como se estivessem na mesma sala. O tráfego vai criptografado, pela rede da Cloudflare.

> [!analogia] O grupo de rádio
>
> Cada caminhoneiro tem um rádio e **um número no grupo**. Qualquer um chama qualquer um, na estrada ou na garagem. Quem não tem rádio, como o mecânico, recebe recado por **alguém que está ao lado dele**. Quem é de fora do grupo não ouve nada.

```animacao
grupo-de-radio-cloudflare
```

## Um nome novo para algo conhecido

O Mesh se chamava **WARP Connector**. Em dezembro de 2026, ele está em **beta** e disponível para contas do Cloudflare One, inclusive gratuitas. A documentação o indica como a escolha padrão para **acesso privado**.

## Tunnel ou Mesh?

| | Tunnel | Mesh |
| --- | --- | --- |
| Para | Publicar site e API | Rede privada |
| Quem começa a conversa | Só quem visita | **Qualquer lado** |
| Leva | HTTP e alguns TCP | Todo TCP, UDP e ICMP |
| Cada máquina tem IP próprio | Não | **Sim** |
| O serviço vê quem chamou | Vê o `cloudflared` | Vê o IP verdadeiro do par |
| Programa | `cloudflared` | Cliente da Cloudflare, ou o nó para Linux |

## Quem participa

- **Aparelho** (*client device*): notebook ou celular de uma pessoa, com login.
- **Nó** (*Mesh node*): um servidor Linux, sem tela, que entra com um token.

Dois notebooks conversam **sem** precisar de nó nenhum. O nó serve para servidores e para alcançar o que não tem cliente.

## Os endereços

Cada participante recebe um IP da faixa `100.96.0.0/12`. Ela foi escolhida para não brigar com as redes comuns de casa e de escritório:

```js faixas.mjs
import { BlockList } from "node:net";
const faixas = { "rede de casa": ["192.168.0.0", 16], "rede de empresa": ["10.0.0.0", 8], "Mesh": ["100.96.0.0", 12] };

function faixaDe(ip) {
  for (const [nome, [base, bits]] of Object.entries(faixas)) {
    const b = new BlockList();
    b.addSubnet(base, bits);
    if (b.check(ip)) return nome;
  }
  return "nenhuma das três";
}
for (const ip of ["192.168.1.20", "10.0.0.50", "100.96.0.10", "100.111.255.1", "100.64.0.1"]) console.log(ip.padEnd(15), faixaDe(ip));
console.log("cabem", (2 ** (32 - 12)).toLocaleString("pt-BR"), "endereços na faixa do Mesh");
```

O resultado:

```text saída
192.168.1.20    rede de casa
10.0.0.50       rede de empresa
100.96.0.10     Mesh
100.111.255.1   Mesh
100.64.0.1      nenhuma das três
cabem 1.048.576 endereços na faixa do Mesh
```

O `100.64.0.1` fica de fora, embora pareça vizinho. Outras redes privadas prontas usam endereços dali, então confira conflitos se você tiver mais de uma.

## Alcançar quem não tem cliente

A impressora e o banco antigo não aceitam instalar nada. Um **nó** na mesma rede anuncia uma **rota**: "o que for para `10.0.0.0/24`, mande para mim".

**Do notebook à impressora**

```fluxo
O notebook chama 10.0.0.100
A Cloudflare vê que essa faixa pertence ao nó do escritório
O nó recebe e repassa na rede local
A impressora responde ao nó
A resposta volta pelo mesmo caminho
```

Para isso, o Linux do nó precisa **repassar pacotes** (*IP forwarding*). Os comandos de instalação do painel já cuidam disso.

## Começando

Em **Networking > Mesh**, escolha **Add participant**. Para aparelho, o painel mostra o instalador e o nome da sua organização. Para nó, mostra os comandos com o token. O servidor pede no mínimo 3 processadores virtuais e 1 GB de memória.

Depois, teste do notebook: `ping 100.96.0.1`, trocando pelo IP que o painel mostrar.

## Nó reserva

Várias máquinas podem registrar-se como **cópias do mesmo nó**. Uma trabalha, as outras esperam. Diferente do Tunnel, é uma ativa por vez. O painel já cria nós novos com essa opção ligada.

> [!nao] O firewall de cada máquina ainda manda
>
> O Mesh leva o pacote até a porta. Se o firewall do servidor não aceita conexão naquela porta, ela continua fechada. Libere só para a faixa do Mesh.

> [!atencao] Rede privada não é rede de confiança
>
> Por padrão, quem está dentro alcança os outros. Escreva políticas no [Gateway](/conceitos/gateway-filtro-de-rede-e-http): o estagiário chega ao servidor de teste, e não ao banco da folha de pagamento.
