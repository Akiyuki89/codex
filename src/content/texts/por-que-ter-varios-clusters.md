> [!definicao]
>
> Um **cluster** é uma unidade de falha: se a API dele cai, ou se alguém aplica a regra errada, o estrago vai até a borda dele. Ter **vários clusters** é desenhar mais bordas. Em troca, você passa a cuidar de tudo mais de uma vez.

> [!analogia] A padaria com dois fornos em casas diferentes
>
> Dois fornos na **mesma cozinha** resolvem quando um queima. Não resolvem quando **falta luz no quarteirão**. Dois endereços resolvem os dois casos. Só que agora são dois aluguéis, duas entregas de farinha e duas chaves. Vale para quem não pode ficar **uma manhã** sem pão.

```animacao
dois-fornos-istio
```

## Os motivos que valem

| Motivo | O que se ganha |
| --- | --- |
| Limitar o estrago | Um erro de configuração derruba um cluster, e não a empresa |
| Aguentar a queda de uma região | A outra região continua atendendo |
| Ficar perto do cliente | Menos tempo de rede |
| Lei ou contrato | Os dados de um país ficam nele |
| Trocar a versão sem susto | Atualize um, olhe, depois o outro |
| Separar times que não confiam um no outro | Cada um com o seu administrador |

## Os motivos que enganam

- **"Vai ficar mais rápido."** Só se o cliente está longe. Dois clusters lado a lado não aceleram nada.
- **"Um para cada time."** Namespaces, cotas e regras de acesso resolvem quase sempre, por uma fração do trabalho.
- **"O cluster ficou grande."** Milhares de pods cabem em um só. Veja antes [mesh em clusters grandes](/conceitos/mesh-em-clusters-grandes).
- **"Assim temos cópia de segurança."** Cluster não é backup: o banco de dados continua sendo um só, ou precisa ser replicado.

## Sem mesh, como um chama o outro?

O Kubernetes não ajuda: um Service só enxerga pods **do próprio cluster**. Para falar com o vizinho, você publica o serviço na entrada de lá, cria domínio, certificado e regra de acesso. E repete para cada serviço.

Com um mesh sobre os dois, `http://frete` é o mesmo nome nos dois lados, e a lista de quem atende junta pods de cá e de lá:

**Uma chamada com o mesh nos dois**

```fluxo
O site, no cluster um, chama http://frete
O proxy tem a lista de pods dos dois clusters
Ele escolhe um perto, se estiver saudável
Se os daqui caírem, os de lá assumem
```

A cifra, a identidade e as regras valem do mesmo jeito através da fronteira.

## O preço

| Item | Com um | Com dois |
| --- | --- | --- |
| Atualizações do Kubernetes e do Istio | 1 | 2, em dias diferentes |
| Certificado raiz comum | Automático | Você cria e guarda |
| Rede entre eles | Não existe | Precisa de rota ou de um gateway |
| Lugar para procurar um erro | 1 | 2, e o caminho entre eles |
| Tráfego cobrado entre regiões | Nenhum | Todo pedido que atravessa |

## Decida

```ramos
O que tira o seu sono?
Uma pessoa apagar tudo por engano -> Dois clusters, com aplicação em dias diferentes
A região inteira cair -> Dois clusters em regiões diferentes, e o banco replicado
Uma máquina cair -> Um cluster com três zonas já resolve
O time de testes atrapalhar a produção -> Um cluster separado, sem mesh ligando os dois
Nada disso -> Fique com um
```

> [!nao] Comece pelo banco
>
> Quase todo plano de duas regiões trava no mesmo ponto: onde está o **dado**. Se o banco vive em uma região só, o segundo cluster atende até a primeira consulta. Resolva isso antes de falar de mesh.

> [!atencao] Dois fornos, dois endereços
>
> Vários clusters diminuem o tamanho do desastre e aumentam o trabalho de todo dia. O mesh junta os serviços, e não os bancos nem as contas.
