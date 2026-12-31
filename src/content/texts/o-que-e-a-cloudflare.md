> [!definicao]
>
> A **Cloudflare** é uma empresa que mantém uma rede de computadores espalhada pelo mundo. Essa rede fica **na frente do seu site**: recebe os visitantes, protege o servidor e entrega as páginas mais depressa.

> [!analogia] A recepção do prédio
>
> Você mora no apartamento 42. Sem recepção, qualquer pessoa bate direto na sua porta. Com recepção, o **porteiro** atende primeiro: entrega o folheto que já está no balcão, manda embora o golpista e só sobe com quem precisa falar com você.

```animacao
recepcao-do-predio-cloudflare
```

## O problema que ela resolve

Um site mora em um computador, o **servidor**. Ele costuma ser um só, em uma cidade só. Daí nascem três dores:

- **Distância.** Quem está longe espera mais, porque a informação precisa viajar.
- **Multidão.** Mil visitas ao mesmo tempo podem deixar o servidor lento.
- **Gente ruim.** O endereço do servidor é público, e qualquer um pode atacá-lo.

A Cloudflare coloca computadores dela no caminho. O visitante fala com o computador **mais perto dele**, e esse computador decide o que fazer.

## O que acontece em uma visita

**Alguém abre exemplo.com.br**

```fluxo
O navegador pergunta: qual é o endereço de exemplo.com.br?
A Cloudflare responde com um endereço dela
O pedido chega ao computador da Cloudflare mais próximo
Ela confere se o pedido parece perigoso
Tem cópia guardada? Entrega na hora
Não tem? Busca no seu servidor e entrega
```

O seu servidor continua existindo. Ele só deixa de atender a porta sozinho.

## Como reconhecer um site atrás dela

Todo site conversa com o navegador usando [cabeçalhos](/conceitos/cabecalhos-http), pequenas etiquetas que acompanham a página. A Cloudflare coloca a sua:

```bash
curl -sI https://www.cloudflare.com
```

```text a etiqueta que interessa
server: cloudflare
```

O comando pede só as etiquetas, sem a página. `server: cloudflare` diz quem atendeu.

## O que ela é e o que ela não é

| Pergunta | Resposta |
| --- | --- |
| Ela hospeda o meu site? | Pode hospedar, mas não precisa. Seu site pode continuar onde está |
| Ela vende domínio? | Sim, [a preço de custo](/conceitos/registrar-dominio-na-cloudflare) |
| Ela é um antivírus? | Não. Ela filtra o tráfego que chega ao site |
| Ela deixa rápido um site malfeito? | Ajuda na entrega. Um código lento continua lento |
| Preciso pagar? | Existe um plano grátis, sem cartão para começar |

## Quando faz sentido

```ramos
Preciso da Cloudflare?
Tenho um site público com domínio próprio -> Sim, o plano grátis já ajuda
Quero publicar um site novo -> Sim, com Workers
Meu sistema só funciona dentro da empresa -> Talvez, com Tunnel e Access
Ainda não tenho domínio -> Dá para brincar com Workers primeiro
```

> [!sim] Comece pelo problema
>
> Anote o que dói hoje: lentidão, ataque, conta alta de tráfego. Cada dor tem um módulo nesta trilha.

> [!nao] Achar que ela conserta tudo sozinha
>
> Colocar a Cloudflare na frente não corrige senha fraca, código com falha nem banco de dados sem cópia de segurança.

> [!atencao] Ela está em toda parte
>
> A própria empresa diz atender cerca de **um em cada cinco sites** da internet. Por isso, quando ela tem uma falha, muita coisa para ao mesmo tempo. Vale saber [como agir quando o site cai](/conceitos/site-caiu-na-cloudflare).
