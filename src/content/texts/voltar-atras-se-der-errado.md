> [!definicao]
>
> **Voltar atrás** é desligar o servidor, **restaurar o banco** de antes da atualização e subir a **versão antiga**. As duas coisas juntas. Só trocar a imagem não funciona, porque o banco já mudou de formato.

> [!analogia] O filme e a legenda
>
> A legenda foi feita para **aquela** edição do filme. Se você troca só o filme, as falas aparecem na hora errada. Trocar só a legenda dá no mesmo. Ou volta o **par** inteiro, ou não volta nada.

```animacao
filme-e-legenda-sonar
```

## Veja a tentativa errada

Depois de atualizar, alguém só trocou o número da imagem de volta:

```text só a imagem antiga, com o banco novo
estado: CAIU
java.lang.IllegalStateException: cannot downgrade a node from version [9.4.10] to version [9.4.7]
```

Quem reclamou primeiro foi a **busca**: o índice dela foi escrito pela versão nova. Alguém apaga só o índice e tenta de novo:

```text sem o índice, ainda com o banco novo
estado: CAIU
Caused by: Database was upgraded to a more recent version of SonarQube. A backup must probably be 
restored or the DB settings are incorrect.
```

Agora é o **banco** que está mais novo do que o programa, e o servidor recusa. Faz certo: escrever ali estragaria os dados.

## A volta inteira

```bash
docker compose stop sonarqube
docker compose exec banco dropdb -U sonar --force sonar
docker compose exec banco createdb -U sonar sonar
docker compose exec -T banco pg_restore -U sonar -d sonar < antes-da-troca.dump
docker compose run --rm --entrypoint sh sonarqube -c 'rm -rf /opt/sonarqube/data/es*'
# volte o número da imagem no compose.yaml
docker compose up -d sonarqube
```

```text depois da volta
estado: UP
versão: 26.11.0.134175
projetos: 3
```

A linha que apaga `data/es…` joga fora só o **índice de busca**. Ele foi montado pela versão nova, e o servidor refaz tudo a partir do banco.

## O que se perde

Tudo o que aconteceu **depois** do backup: análises, comentários, falsos positivos marcados. As análises podem ser refeitas. As marcas feitas à mão, não. Por isso a janela de atualização começa **parando** as análises.

```ramos
Volto ou insisto?
O servidor não sobe e o log não explica em 30 minutos -> Volte
Subiu, mas um plugin importante falhou -> Tire o plugin primeiro; depois decida
Subiu, e as notas mudaram -> Não volte: a régua mudou, e é esperado
Já se passaram dois dias de uso -> Não volte: perder dois dias costuma ser pior
```

## Combine o horário de desistir

Escreva no plano: "se às 13h não estiver funcionando, a gente volta". Sem isso, às 15h ainda há alguém dizendo "só mais uma tentativa", e a janela acabou faz tempo.

> [!nao] Ensaiou a ida, ensaie a volta
>
> No servidor de ensaio, faça o caminho completo: atualize e volte. Na primeira vez, sempre falta um comando. Melhor que falte ali.

> [!atencao] O par inteiro
>
> Filme antigo com legenda antiga. Programa antigo com banco antigo. Metade não funciona.
