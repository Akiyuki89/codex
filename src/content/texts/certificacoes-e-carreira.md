> [!definicao]
>
> Esta página trata da **carreira em segurança ofensiva**: o que se faz no dia a dia, como se chega lá e o papel das certificações práticas. O panorama geral, com custos, está em [certificações, da entrada ao avançado](/conceitos/certificacoes-da-entrada-ao-avancado).

> [!analogia] A faixa do judô
>
> A faixa preta diz que alguém treinou por anos, com testemunhas. Não diz que é uma boa professora, nem que você deve arrumar briga na rua. E ninguém começa por ela. No primeiro mês inteiro, aprende-se a **cair**.

```animacao
faixa-do-judo
```

## Um dia de trabalho

```text
09:00  reunião com o cliente: o que mudou no escopo
09:40  conferir contas de teste (duas não funcionam)
10:30  testar a área de permissões, anotando
12:30  almoço
13:30  confirmar um achado e repetir do zero
15:00  avisar por telefone uma falha grave
15:30  escrever
17:00  revisar o texto da colega
17:40  diário e lista de amanhã
```

Mais ou menos metade é conversa e texto. Se isso desanima, melhor saber agora. Se anima, você já tem uma vantagem, porque muita gente boa de técnica foge dessa metade.

## Como se chega

São poucas as vagas de entrada, porque a pessoa mexe em sistema de cliente. Quem chega quase sempre veio de outro lugar:

| De onde | O que já traz |
| --- | --- |
| desenvolvimento | lê código, entende por que o erro aconteceu |
| infraestrutura e redes | sabe como as coisas são montadas de verdade |
| suporte | paciência, e conhece o usuário |
| SOC, Blue Team | sabe o que aparece e o que não aparece |

Não é desvio. É a base que falta em quem só estudou ferramentas. Um pentester que nunca administrou um servidor recomenda consertos impossíveis.

## As certificações práticas

Pedem que você faça, e em geral que escreva:

| Momento | Exemplos | Formato |
| --- | --- | --- |
| Primeira prática | eJPT, PT1 | laboratório guiado |
| Intermediária | CPTS (Hack The Box), PNPT | vários dias, **com relatório** |
| A mais pedida em anúncio | OSCP e OSCP+ | um dia de prova, mais relatório |
| Simulação de adversário | CRTO e semelhantes | laboratório longo |
| Web | BSCP (PortSwigger) | prática, preço baixo |

Sobre a OSCP, duas novidades que os vídeos antigos não contam. A versão **OSCP+ vence em três anos**, e a OSCP tradicional não vence. E, desde **1º de dezembro de 2026**, a OSCP+ usa uma nota **equalizada**, no lugar da antiga pontuação fixa: provas mais difíceis e mais fáceis passam a ser comparáveis. Confira as regras e o preço no site oficial, na semana da compra.

Nenhuma delas é obrigatória. Uma, bem escolhida, ajuda a passar do filtro.

## O que pesa na entrevista

1. **Um relatório seu**, de laboratório, bem escrito.
2. **Explicar um achado** para alguém de fora da área, em dois minutos.
3. **O que você não fez**, e por quê. Mostra juízo.
4. **Ética sem hesitar.** “Já testou algum site sem autorização?” Há uma resposta certa, e ela precisa ser verdade.
5. Só então, a técnica.

A quarta elimina gente toda semana. Ninguém entrega as chaves de um cliente a quem conta, com orgulho, que entrou no sistema da faculdade.

## O lado difícil

- **Prazos curtos** e projetos em sequência, com pouco tempo para estudar.
- **Entregar notícia ruim** a quem fez o sistema.
- **Repetição**: o mesmo achado no décimo cliente.
- **Viagem e horário** incomuns em parte das vagas.

E há caminhos vizinhos com mais vagas e muito em comum: segurança de aplicações, engenharia de detecção, segurança em nuvem. Quem pensa como atacante vale muito nos três.

## Um plano de doze meses

- [ ] **1 a 3**: redes, Linux e uma linguagem. Sem atalho.
- [ ] **4 a 6**: Web Security Academy, um tema por semana, com anotação.
- [ ] **7 a 8**: vinte máquinas em plataforma de treino, com **um relatório a cada cinco**.
- [ ] **9**: um relatório completo, revisado por outra pessoa e publicado.
- [ ] **10 a 11**: uma certificação prática, se couber no bolso.
- [ ] **12**: candidaturas, inclusive para as áreas vizinhas.

> [!nao] Escolhas de exemplo
>
> A tabela traz as que mais aparecem em anúncios e conversas. Formatos e preços mudam. Nenhuma marca pagou por estar aqui.

> [!atencao] Aprenda a cair primeiro
>
> O primeiro exercício não é invadir. É montar uma máquina, quebrar, e restaurar do *snapshot*. Quem não tem medo de quebrar aprende três vezes mais rápido.

## Fontes

- [OffSec: OSCP+](https://www.offsec.com/products/oscp-plus/)
- [Hack The Box: CPTS](https://academy.hackthebox.com/preview/certifications/htb-certified-penetration-testing-specialist)
- [PortSwigger: certificação](https://portswigger.net/web-security/certification)
