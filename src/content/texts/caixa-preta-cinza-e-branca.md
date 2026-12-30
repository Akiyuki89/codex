> [!definicao]
>
> Os nomes dizem **quanta informação** quem testa recebe. **Preta**: nada além do nome. **Cinza**: contas comuns e documentação. **Branca**: código, configuração e conversa com quem construiu.

> [!analogia] Achar os óculos em casa alheia
>
> Sem dica, você abre gaveta por gaveta, e metade do dia foi embora no banheiro. Com “deixei na sala”, leva dez minutos. Com a dona ao lado, ela lembra que caíram atrás do sofá e ainda conta que a cadeira está com o pé solto.

```animacao
oculos-em-casa-alheia
```

## “Mas o invasor não tem o código!”

É o argumento mais ouvido, e engana por três motivos:

1. **Tempo.** Quem ataca pode ficar três meses. O teste dura duas semanas. Dar informação **compensa** essa diferença.
2. **Quem ataca pode ter conta.** Aluno, ex-funcionário, fornecedor, ou qualquer um com uma senha vazada.
3. **Segredo não é proteção.** Se a segurança depende de ninguém conhecer o endereço do painel, isso já é um achado.

## O mesmo sistema, três olhares

Um exemplo com o portal da escola: oito falhas plantadas em um ambiente de teste, e onde cada modo consegue enxergar:

```text falhas.txt
nome                                   preta cinza branca
versao antiga do servidor web          sim   sim   sim
pagina de erro mostra caminhos         sim   sim   sim
aluno ve boletim de outro              nao   sim   sim
professor vira coordenador             nao   sim   sim
sessao continua apos trocar a senha    nao   sim   sim
senha do banco no repositorio          nao   nao   sim
resumo de senha fraco                  nao   nao   sim
tarefa noturna roda como administrador nao   nao   sim
```

```bash
awk 'NR==1 {next} {n++; for (i=0;i<3;i++) if ($(NF-2+i)=="sim") v[i]++}
     END {split("preta cinza branca",m," "); for (i=0;i<3;i++) printf "%-7s %d de %d\n", m[i+1], v[i], n}' falhas.txt
```

```text saída
preta   2 de 8
cinza   5 de 8
branca  8 de 8
```

A tabela é inventada, com um padrão que se repete na vida: **as falhas de permissão só aparecem para quem tem conta**, e são as que mais doem em sistemas próprios. Um teste de caixa preta no portal gastaria dias na tela de entrada.

## Quando cada uma

| Modo | Boa para | Ruim para |
| --- | --- | --- |
| Preta | ver o que o mundo vê; medir a detecção | cobertura |
| **Cinza** | quase todo sistema com usuários | achar segredo no código |
| Branca | sistema crítico, criptografia, antes do lançamento | orçamento curto e equipe indisponível |

Dá para misturar: dois dias de preta, para ver a borda, e o resto de cinza.

## O pacote da caixa cinza

O que entregar no primeiro dia, para não perder o segundo:

- [ ] **Duas contas de cada papel**, da mesma turma e de turmas diferentes. Com uma só, não se testa “ver o que é do outro”.
- [ ] Dados inventados já carregados nas contas.
- [ ] Desenho simples do sistema, nem que seja foto de quadro.
- [ ] Documentação da API, se houver.
- [ ] O que mudou desde o último teste.
- [ ] O que tira o sono de quem construiu. Pergunte: “o que você testaria?”.

A última rende achados com uma frequência constrangedora. Quem escreveu sabe onde colou com fita.

## Caixa branca sem teste

Se só puder pagar poucos dias, uma [leitura de código](/conceitos/revisao-de-codigo-com-olhos-de-seguranca) com quem o escreveu ao lado costuma render mais que o dobro do tempo do lado de fora. Não tem o brilho de “invadiram”. Tem a linha exata do conserto.

> [!nao] Falhas de exemplo
>
> A distribuição foi montada para mostrar o padrão. Cada sistema dá uma tabela diferente.

> [!atencao] Conte as duas contas
>
> Antes do próximo teste, veja se há **duas** contas de cada papel prontas. Na maioria das vezes não há, e o primeiro dia inteiro é gasto criando.

## Fontes

- [OWASP WSTG: abordagem dos testes](https://owasp.org/www-project-web-security-testing-guide/)
- [NIST: teste de caixa cinza](https://csrc.nist.gov/glossary/term/gray_box_testing)
