> [!definicao]
>
> Um backup **resiste a ransomware** quando continua inteiro mesmo que o invasor tenha a senha do administrador. Para isso, a cópia fica em um lugar que **não aceita** apagar nem alterar.

> [!analogia] O caderno a caneta
>
> O diário da turma é escrito a **caneta**, em um caderno que fica na **secretaria**. Você pode **acrescentar** uma linha. Não pode arrancar folha nem passar borracha. Se alguém escrever uma bobagem hoje, tudo bem: a página de **ontem** continua lá, inteira. Um caderno a lápis, na sua mochila, some junto com a mochila.

```animacao
caderno-a-caneta-cy
```

## Tentamos apagar, e não deixou

Usamos o **restic** com o seu servidor em modo de só acrescentar:

```bash
rest-server --path ./repo --listen 127.0.0.1:8000 --append-only
```

Fizemos uma cópia boa. Depois estragamos o arquivo, como um ransomware faria, e copiamos de novo. Por fim, com a **senha certa** do repositório, tentamos apagar a cópia boa:

```text saída
$ restic forget --keep-last 1 --prune
Fatal: unexpected HTTP response (403): 403 Forbidden

$ restic snapshots --compact
ID        Time                 Host  Tags    Size
68452548  2026-12-29 03:47:00  lab           37 B
15b5e80f  2026-12-29 03:47:02  lab           27 B
```

As duas continuam lá. A segunda tem o arquivo estragado, e a primeira, o bom:

```text saída
$ restic restore 68452548 --target volta
Summary: Restored 3 files/dirs (37 B) in 0:00
notas do primeiro bimestre
```

No teste, o servidor estava sem senha própria e sem TLS, porque só escutava em `127.0.0.1`. Na rede, use os dois.

## 3-2-1-1-0

| Número | Significa |
| --- | --- |
| **3** | Cópias dos dados |
| **2** | Tipos de lugar |
| **1** | Longe do prédio |
| **1** | Desligada da rede ou **que não se apaga** |
| **0** | Erros no último teste de restauração |

## Jeitos de não deixar apagar

| Jeito | Como |
| --- | --- |
| Servidor só de acréscimo | O exemplo acima |
| **Trava de objeto** na nuvem | O armazenamento recusa apagar antes do prazo, até para o dono |
| Disco que se **desconecta** | Funciona, se alguém lembrar |
| Outra conta de nuvem | Senhas e donos diferentes |

Apagar cópias velhas continua necessário. Faça **do outro lado**, a partir da máquina do backup, com uma credencial que o servidor de produção não tem.

## Por onde os backups morrem

- O servidor de backup usa o **mesmo** login de administrador do resto
- A pasta de cópias está montada como disco de rede, e é cifrada junto
- O sistema copia o arquivo já estragado por cima do bom
- Ninguém percebe que a cópia falha **há quatro meses**

## O teste que importa

**Uma vez por trimestre**

```fluxo
Escolha um sistema importante
Restaure em uma máquina vazia, sem acesso à produção
Ligue e use: as notas estão lá?
Anote quanto tempo levou
O que faltou? Senha, licença, configuração?
```

- [ ] A chave que decifra o backup está guardada **fora** dele
- [ ] Um alerta avisa quando a cópia falha **ou não acontece**
- [ ] O volume mudou muito de um dia para outro? Alguém olha
- [ ] Sei em quantas horas volto, e a direção também sabe

> [!nao] Restaurar em cima da rede ainda invadida
>
> Se quem entrou continua lá, a cópia recém-restaurada é cifrada de novo. Primeiro expulse, depois restaure, em máquinas limpas.

> [!atencao] Backup não resolve vazamento
>
> Muitos grupos **copiam** os dados antes e ameaçam publicar. A cópia devolve a operação, e não o segredo. Para isso servem detectar a saída e [guardar menos](/conceitos/lgpd).
