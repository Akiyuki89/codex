> [!definicao]
>
> **Certificados avançados** são emitidos e renovados pela Cloudflare com as escolhas que você fizer. **Certificados próprios** (*custom*) são comprados por você em outro lugar e enviados para ela.

> [!analogia] O uniforme
>
> O **grátis** é tamanho único e serve em quase todos. O **avançado** é sob medida: você escolhe, e a costureira refaz quando gasta. O **próprio** é o terno que você já tem no armário: cabe perfeitamente, e quem leva para a lavanderia é você.

```animacao
uniforme-sob-medida-cloudflare
```

## Os três, lado a lado

| | Universal | Avançado | Próprio |
| --- | --- | --- | --- |
| Preço em dezembro de 2026 | Grátis | US$ 10 por mês, por domínio | Você compra fora |
| Plano | Todos | Todos, como complemento | Business e Enterprise |
| `api.loja.exemplo.com.br` | Não | Sim | Se estiver escrito nele |
| Escolher a emissora | Não | Sim | Sim |
| Escolher a validade | Não | Sim | Depende da emissora |
| Quem renova | Cloudflare | Cloudflare | **Você** |

O complemento se chama **Advanced Certificate Manager**.

## O caso número um: o segundo andar

Você tem `api.loja.exemplo.com.br` e o navegador reclama. O certificado grátis só vai até [um andar](/conceitos/certificados-da-borda).

```ramos
Preciso mesmo pagar?
Posso renomear para api-loja.exemplo.com.br -> Renomeie. Custa zero
O nome está impresso, ou no código de mil clientes -> Avançado
São muitos nomes assim, criados toda semana -> Avançado com Total TLS
```

## Total TLS

Com o complemento, há um botão chamado **Total TLS**. Ele olha os seus registros laranja e cria um certificado para cada nome que o grátis não cobre. Nome novo, certificado novo, sem você lembrar.

Ele pede que o DNS inteiro esteja na Cloudflare.

## Pedindo um avançado

**SSL/TLS, Edge Certificates**

```fluxo
Selecione Order Advanced Certificate
Escolha a emissora
Liste os nomes: raiz, *.exemplo.com.br, *.loja.exemplo.com.br
Escolha a validade
Espere o estado mudar para Active
```

Um certificado aceita até **50 nomes**, com asteriscos. As validades vão de duas semanas a três meses. Um ano só existe no Enterprise.

Validade curta parece incômodo, e é proteção: se a chave vazar, serve por pouco tempo. Como a renovação é automática, você não sente.

## O que mais vem no pacote

- Mínimo de TLS [por endereço](/conceitos/versao-minima-do-tls), e não só no domínio inteiro.
- Escolha das cifras, exigida por certas auditorias.
- Lista própria de autoridades em que a Cloudflare deve confiar na origem.

## Quando levar o seu

Empresas grandes às vezes são obrigadas a usar certificado **OV** ou **EV**, com o nome da empresa verificado por uma emissora específica. A Cloudflare não emite esses tipos. Você compra e envia o arquivo com a chave.

O preço escondido é a **renovação manual**. Certificado próprio vencido é uma das causas mais comuns de site grande fora do ar.

- [ ] Lembrete 60 dias antes, para duas pessoas
- [ ] Aviso ligado em [Notifications](/conceitos/avisos-da-cloudflare)
- [ ] Universal SSL ligado, como rede de proteção para os outros nomes

> [!sim] Peça o avançado antes da mudança
>
> Ele pode ser emitido **antes** de o tráfego passar pela Cloudflare. Para um site que não pode piscar, elimina a espera do certificado grátis.

> [!nao] Comprar EV esperando a barra verde
>
> Os navegadores tiraram esse destaque há anos. O visitante não vê diferença.

> [!atencao] R2 e Pages ficam de fora
>
> Domínios ligados a [R2](/conceitos/arquivos-publicos-no-r2) e a projetos do Pages usam certificados de outro produto da casa e ignoram o avançado. Não compre o complemento pensando neles.
