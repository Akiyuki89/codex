> [!definicao]
>
> Nesta **missão** ninguém roda nada parecido com ransomware. O “estrago” é um comando que troca o conteúdo de arquivos inventados por uma linha de texto, dentro de uma pasta de teste. O que se treina de verdade é **perceber, escolher a cópia certa, restaurar e provar**.

> [!analogia] O bolo de aniversário que caiu no chão
>
> Há um segundo bolo no freezer, garantem. Alguém já abriu para ver? É de chocolate, está inteiro, descongela em quanto tempo? A festa das quatro não é a hora de descobrir que no freezer há só a caixa vazia.

```animacao
bolo-no-chao
```

## O cenário

A pasta `documentos` da secretaria, em miniatura: 200 arquivos inventados. Há uma cópia de ontem à noite e uma de hoje ao meio-dia. O estrago começa às 11h40 e só é percebido às 14h.

Já viu o problema? **A cópia do meio-dia copiou o estrago.** Guarde essa informação.

## Antes: a cópia e o resumo

Uma cópia útil tem três coisas: os arquivos, a **lista de resumos** deles (o *hash*, uma impressão digital do conteúdo) e um lugar onde quem estraga não alcança.

```bash
cd documentos && sha256sum *.txt > ../copias/ontem.sha256 && cd ..
tar czf copias/ontem.tgz documentos
wc -l < copias/ontem.sha256
```

```text saída
201
```

São 200 fichas e um arquivo a mais: a isca.

## A isca

`000-leia.txt` não serve para nada. Ninguém tem motivo para abri-lo, e ele é o primeiro em ordem alfabética, justamente a ordem em que muitos programas percorrem uma pasta. Se ele mudar, algo está mexendo em tudo.

```bash vigia.sh
# compara a isca a cada segundo; se mudou, avisa e para o acesso à pasta
certo=$(sha256sum documentos/000-leia.txt | cut -c1-64)
inicio=$(date +%s)
while sleep 1; do
  agora=$(sha256sum documentos/000-leia.txt 2>/dev/null | cut -c1-64)
  if [ "$agora" != "$certo" ]; then
    echo "ALERTA após $(( $(date +%s) - inicio )) s: a isca mudou"
    chmod -R a-w documentos && chmod a-w documentos
    echo "pasta travada para escrita"
    break
  fi
done
```

Em um servidor de arquivos de verdade, a ação seria derrubar a sessão da máquina que está escrevendo.

## O estrago, em câmera lenta

O exercício troca o conteúdo dos arquivos um a um, vinte por segundo, com a vigia ligada:

```text saída
ALERTA após 3 s: a isca mudou
pasta travada para escrita
fichas estragadas: 12 de 200
```

A isca não impediu. Ela **limitou**. Sem ela, seriam as 200 fichas, e mais o que houvesse nas outras pastas. Um programa real é bem mais rápido que este, e é por isso que a isca é uma camada, não a única.

Para o resto da missão, vamos ao pior caso: ninguém viu, tudo foi perdido e a cópia das 12h rodou por cima.

## Que cópia usar?

A tentação é pegar a mais nova. Olhe dentro **antes** de restaurar:

```bash
for c in copias/ontem.tgz copias/hoje-12h.tgz; do
  boas=$(tar xzOf $c documentos/ficha-001.txt documentos/ficha-100.txt documentos/ficha-200.txt | grep -c '^aluno')
  echo "$c: $boas de 3 amostras legíveis, $(stat -c %s $c) bytes"
done
```

```text saída
copias/ontem.tgz: 3 de 3 amostras legíveis, 3686 bytes
copias/hoje-12h.tgz: 0 de 3 amostras legíveis, 2380 bytes
```

Três amostras já respondem. O tamanho também fala: a cópia estragada encolheu. Com arquivos cifrados aconteceria o contrário, ela **incharia**, porque dado cifrado não comprime. Uma cópia que muda muito de tamanho de um dia para o outro merece alerta.

## Restaurar e provar

Nunca por cima. Restaure ao lado, confira e só depois troque:

```bash
inicio=$(date +%s%N)
mkdir -p volta && tar xzf copias/ontem.tgz -C volta
cd volta/documentos
sha256sum --quiet -c ../../copias/ontem.sha256 && echo "todos os resumos conferem"
echo "arquivos: $(ls | wc -l)   tempo: $(( ($(date +%s%N) - inicio) / 1000000 )) ms"
```

```text saída
todos os resumos conferem
arquivos: 201   tempo: 7 ms
```

O `--quiet` só fala dos que falham. Silêncio seguido da frase é a melhor notícia do dia.

E se a cópia tivesse um defeito? Prove que o teste reprova, senão ele não vale nada:

```bash
echo 'x' >> volta/documentos/ficha-077.txt
(cd volta/documentos && sha256sum --quiet -c ../../copias/ontem.sha256)
```

```text saída
ficha-077.txt: FAILED
sha256sum: WARNING: 1 computed checksum did NOT match
```

## Os números que saem daqui

O tempo do laboratório não serve para a escola. São arquivos minúsculos no mesmo disco. O **método** serve. Eva repetiu com a pasta real, em uma máquina de teste:

| Medida | O que é | Na escola | Combinado |
| --- | --- | --- | --- |
| perceber | do início ao alerta | 4 min | 10 min |
| decidir | escolher a cópia e autorizar | 55 min | 30 min |
| restaurar | copiar e conferir | 2 h 10 | 4 h |
| **perda** (RPO) | da cópia boa até o estrago | 16 h | 24 h |

O gargalo não foi a máquina. Foi **decidir**: ninguém sabia quem podia autorizar. Custou zero real para consertar.

## No dia de verdade, falta um passo

Entre “percebi” e “restaurei” existe o mais importante: **tirar a pessoa de dentro**. Restaurar com o invasor ainda na rede é encher a banheira sem tampa. A sequência está em [ransomware: as primeiras horas](/conceitos/ransomware-as-primeiras-horas) e em [erradicar e recuperar](/conceitos/erradicar-e-recuperar).

- [ ] Uma cópia fora do alcance das contas de administrador do dia a dia, que não possa ser alterada.
- [ ] Mais de um ponto no tempo: a mais nova pode estar estragada.
- [ ] Resumos guardados em outro lugar.
- [ ] Restauração completa treinada a cada semestre, com relógio.
- [ ] Iscas nas pastas compartilhadas, e as pessoas avisadas de que elas existem.
- [ ] Nome de quem autoriza, com substituto.

> [!nao] Só com arquivos inventados
>
> Faça em pasta e máquina de teste. Nada de baixar amostra real “para ver se o antivírus pega”. O treino está em perceber e voltar, e isso não precisa de nada perigoso.

> [!atencao] Restaure uma coisa por mês
>
> Uma pasta sorteada, quinze minutos. No fim do ano são doze provas de que a cópia existe, e o dia ruim fica muito parecido com uma terça-feira.

## Fontes

- [CISA: guia StopRansomware](https://www.cisa.gov/stopransomware/ransomware-guide)
- [NIST SP 1800-25: identificar e proteger dados contra ransomware](https://csrc.nist.gov/pubs/sp/1800/25/final)
