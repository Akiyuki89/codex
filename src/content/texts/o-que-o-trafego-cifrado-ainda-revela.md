> [!definicao]
>
> Com o **TLS**, ninguém no caminho lê o que você envia. Mas a conversa deixa **metadados**: quem falou com quem, quando, por quanto tempo e com que volume. Eles bastam para muita coisa, boa e ruim.

> [!analogia] O envelope lacrado
>
> O carteiro não abre a carta. Ainda assim, ele sabe o **remetente**, o **destino**, o **dia** e o **peso**. Se todo dia 5 chega um envelope fino de um laboratório, e no dia 6 você vai à farmácia, ele nem precisa ler. O lacre protege o texto. O lado de fora do envelope continua à mostra. Um porteiro atento usa isso para o bem: estranha uma caixa de 30 quilos que sai às 3 da manhã.

```animacao
envelope-lacrado-cy
```

## O que aparece em uma visita HTTPS

O computador do aluno abriu duas páginas da livraria, com TLS 1.3. Capturamos no caminho:

```text
10.20.20.31 → 10.20.20.1     DNS  Standard query A livraria.example
10.20.20.31 → 198.51.100.80  TLSv1.3  Client Hello (SNI=livraria.example)
198.51.100.80 → 10.20.20.31  TLSv1.3  Server Hello, Change Cipher Spec, Application Data
198.51.100.80 → 10.20.20.31  TLSv1.3  Application Data
```

O endereço da página e o texto estão protegidos. O **nome do site** apareceu duas vezes: na pergunta ao [DNS](/conceitos/dns) e no **SNI**, o campo em que o navegador diz com qual site quer falar.

As duas páginas têm tamanhos diferentes, e isso também se vê:

```text tshark -qz conv,tcp (bytes recebidos)
página curta    3608 bytes
página longa    43 kB
```

| Dado | Quem está no caminho vê? |
| --- | --- |
| Conteúdo, senhas, endereço completo da página | Não |
| IP dos dois lados, porta, horário, duração | Sim |
| Tamanho e ritmo | Sim |
| Nome do site, pelo SNI | Sim, sem ECH |
| Nome do site, pelo DNS | Sim, sem DoH ou DoT |
| Certificado do servidor | No TLS 1.2, sim. No 1.3, não |

Conferimos a última linha nos dois casos. Com TLS 1.2, o `tshark` mostrou o pacote `Certificate` e o nome dentro dele. Com 1.3, ele já vai cifrado.

## Como a defesa usa isso

Abrir o TLS dos funcionários custa caro e cria riscos. Muita coisa se descobre **sem abrir**:

| Sinal | Por que chama atenção |
| --- | --- |
| Mesmo destino, em intervalo de relógio | Gente não acessa sites a cada 60 segundos exatos |
| Muito mais envio do que recebimento | Navegar é receber. Enviar gigabytes pede motivo |
| Destino que ninguém mais na empresa acessa | O raro merece uma olhada |
| Nome do SNI que não combina com o DNS consultado | O programa não se comporta como um navegador |
| “Assinatura” do início do TLS incomum | O programa não é o que diz ser |

Essa última ideia tem nome: **JA4**. Ela resume como o programa inicia o TLS. O mesmo programa costuma repetir o mesmo resumo:

```text
198.51.100.80  livraria.example  t13d0312h2_55b375c5d22e_e035b0d0e93b
198.51.100.80  livraria.example  t13d0312h2_55b375c5d22e_e035b0d0e93b
```

É uma pista, e não uma identidade: programas diferentes que usam a mesma biblioteca podem coincidir.

## O nome também está sendo protegido

O **ECH**, ***Encrypted Client Hello***, cifra o começo da conversa, com o SNI verdadeiro dentro. Quem está no caminho vê só um nome genérico do provedor. Ele virou padrão na [RFC 9849](https://www.rfc-editor.org/rfc/rfc9849). Funciona quando o site e o navegador o adotam, e faz sentido junto com DNS cifrado: sem isso, o nome escapa pela pergunta.

Para a defesa, isso muda o posto de observação. O que a rede deixa de ver precisa ser visto **no aparelho** e no DNS da casa.

- [ ] Existe uma linha de base: o que é normal para cada tipo de máquina
- [ ] As consultas de DNS são registradas
- [ ] O volume de saída por máquina é medido
- [ ] As pessoas sabem o que é registrado e por quanto tempo

> [!nao] Dizer que “é HTTPS, então está tudo bem”
>
> O cadeado prova que a conversa é privada, e não que o outro lado é honesto. Um site falso também tem HTTPS, e um programa malicioso também cifra o que envia.

> [!atencao] Metadado também é dado pessoal
>
> Saber que alguém acessa toda semana o site de uma clínica diz muito sobre a pessoa. Guarde o mínimo, pelo tempo necessário, com acesso controlado. No Brasil, a LGPD vale também para esses registros quando eles levam a uma pessoa.
