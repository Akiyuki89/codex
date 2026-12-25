Estes são os seus "olhos" e a sua "bússola" dentro da linha de comando.

## Onde estou e o que há aqui

```bash
pwd              # onde estou?
ls -lah          # tudo, com detalhes e tamanhos legíveis
cd /var/log      # caminho absoluto
cd ..            # sobe um nível
cd               # volta para a sua pasta pessoal
cd -             # volta para a pasta anterior
```

E sobre a máquina e a sessão:

```bash
whoami           # meu usuário
hostname         # nome da máquina
date             # data, hora e fuso
uptime           # há quanto tempo está ligada e a carga
history          # comandos anteriores
```

## Criar, copiar e mover

```bash
touch notas.txt              # cria um arquivo vazio ou atualiza a data
mkdir -p projetos/api/src    # cria a pasta e as que faltarem no caminho
cp notas.txt copia.txt       # copia um arquivo
cp -r api api-backup         # copia uma pasta inteira
mv notas.txt ideias.txt      # renomeia
mv ideias.txt projetos/      # move
```

No Linux, renomear é "mover" o arquivo para o mesmo lugar com outro nome.

> [!atencao] cp e mv substituem sem perguntar
>
> Se o destino já existe, ele é trocado em silêncio. Use `-i` para pedir confirmação ou `-n` para nunca sobrescrever.

## Apagar

```bash
rm notas.txt         # apaga o arquivo
rm -r pasta          # apaga a pasta e o que há nela
rm -rf pasta         # o mesmo, sem perguntar nada
rmdir pasta          # só apaga se estiver vazia
```

O `r` entra nas subpastas e o `f` força a exclusão. Não há lixeira nem volta.

> [!nao] O perigo do rm -rf na raiz
>
> É autocanibalismo: o sistema apaga a si mesmo, inclusive a ferramenta que está apagando. O `rm` moderno recusa `rm -rf /`, mas **não** protege você de `rm -rf /*` nem de um `rm -rf "$PASTA"/*` com a variável vazia.

Antes de apagar com curinga, troque o `rm` por `ls` e veja a lista. É um segundo que salva o dia.

## Curingas

O shell troca o curinga pelos nomes que combinam **antes** de rodar o comando.

- **`*`:** qualquer sequência. `*.log` pega todos os logs.
- **`?`:** um caractere. `foto?.png` pega `foto1.png`.
- **`[]`:** um da lista. `log[1-3]` pega `log1`, `log2` e `log3`.
- **`{}`:** expande uma lista. `cp app.{js,bak}` vira `cp app.js app.bak`.

O `*` não inclui arquivos ocultos, a menos que você escreva `.*`.
