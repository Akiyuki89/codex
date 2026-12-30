> [!definicao]
>
> Uma **amostra** é uma cópia de um programa suspeito, guardada para estudo. **Segura** não quer dizer que o programa é bonzinho: quer dizer que você sabe o que tem na mão, de onde veio e que ele não vai rodar por acidente.

> [!analogia] A aula de primeiros socorros
>
> Ninguém aprende massagem cardíaca em um infarto de verdade. Começa em um **boneco**. O boneco tem peito, tem costelas que estalam, e ninguém morre se você errar. Meses depois, a ambulância. Quem pula o boneco aprende mal, e às custas de alguém.

```animacao
boneco-de-treino
```

## A escada

| Degrau | O que é | Risco |
| --- | --- | --- |
| 1 | programas **seus**, escritos para analisar | nenhum |
| 2 | arquivo **EICAR** | nenhum |
| 3 | *crackmes* e desafios | baixo |
| 4 | salas on-line, com a amostra no ambiente delas | baixo |
| 5 | malware real, em repositório sério | alto |

Dá para ir muito longe sem sair do quarto degrau. Várias pessoas que trabalham com isso estudaram anos assim.

## Degrau 1: o seu

Este módulo usa um programa chamado **Leitor Rápido**, escrito para o CODEX. Ele imita, sem fazer mal, três hábitos comuns: esconder um texto, deixar um arquivo e avisar alguém pela rede. Só fala com `127.0.0.1`, a **própria** máquina, e só escreve na pasta `saida`.

```c leitor.c
RUN cat leitor.c
```

Compile e guarde. Ele aparece nos próximos artigos:

```bash
gcc -O1 -o leitor leitor.c
./leitor
```

```text saída
Leitor de PDF Rapido 3.0
sem rede, tento depois
```

Você acabou de ler o código. Na vida real, ele não vem junto. Tente esquecê-lo e descobrir tudo de novo, de fora.

## Degrau 2: EICAR

É um texto de 68 letras, combinado entre os fabricantes de antivírus. Todos fingem que é um vírus. Serve para testar se o antivírus está acordado e se o alerta **chega** a quem deveria. Baixe em [eicar.org](https://www.eicar.org/). Avise a equipe antes, porque ele toca de verdade.

## Degrau 3 e 4: desafios

- **Crackmes**: pequenos programas que pedem uma senha, feitos para treinar leitura de Assembly.
- **Flare-On**: desafio anual da equipe FLARE, do Google. Os antigos ficam publicados, com soluções.
- **TryHackMe** e **Hack The Box**: salas de análise com a máquina deles.
- Blogs de análise: releia o caso com o relatório ao lado.

Mesmo um desafio é um programa de um desconhecido. Rode no [laboratório](/conceitos/um-laboratorio-que-nao-vaza).

## Degrau 5: de verdade

Existem repositórios mantidos para pesquisa, como o **MalwareBazaar**, do projeto abuse.ch, e o **VirusShare**. O que vem dali **funciona**. Só entre com:

- [ ] Laboratório testado hoje, parede por parede
- [ ] Autorização de quem é dono da rede
- [ ] Motivo claro: que pergunta esta amostra responde?
- [ ] Um nome para ligar se der errado

:::perigo
Não peça amostras em grupos e fóruns, nem compartilhe as suas. Além do risco, distribuir programa feito para invadir pode ser **crime** no Brasil, pelo artigo 154-A do Código Penal.
:::

## Guardar

O perigo maior é o clique distraído. Regras da casa:

1. Dentro de um **ZIP com senha**. O costume mundial é a senha `infected`. Ela não é segredo: serve para ninguém abrir sem querer e para o antivírus não apagar.
2. Sem permissão de execução e com um final que não abre sozinho.
3. O nome é o **hash**, e não “fatura”.
4. Uma ficha ao lado.

```bash guarda.sh
#!/bin/bash
# guarda.sh <arquivo> <de onde veio> : põe uma amostra no cofre
set -eu
mkdir -p cofre
h=$(sha256sum < "$1" | cut -d' ' -f1)
cp "$1" "cofre/$h.amostra"
chmod 400 "cofre/$h.amostra"
echo "$(date -u +%F),$h,$(stat -c %s "$1"),$2" >> cofre/fichas.csv
echo "guardada: ${h:0:16}…"
```

```text saída
guardada: f8a7ceeb2d7c5b03…
-r-------- f8a7ceeb2d7c5b0313307611
-rw-r--r-- fichas.csv
./cofre/…4f090628b1d2304c.amostra: Permission denied
```

Tentar rodar por engano dá “permissão negada”. Era a ideia.

## E o arquivo suspeito que chegou no trabalho?

Não é amostra de estudo: é uma **prova**. Siga a [cadeia de custódia](/conceitos/cadeia-de-custodia). E antes de mandar para um site de análise, pesquise só o **hash**. O arquivo pode conter dados da empresa, e enviá-lo avisa o invasor de que você percebeu.

> [!nao] Baixar por curiosidade
>
> Um pacote com “10 mil vírus” não ensina nada e enche seu computador de risco. Uma amostra, com uma pergunta, ensina.

> [!atencao] Escreva a sua próxima
>
> Mude o Leitor Rápido: outra chave, outro nome, outro arquivo. Entregue só o programa pronto a um colega. Quem monta aprende os dois lados, sem prejudicar ninguém.
