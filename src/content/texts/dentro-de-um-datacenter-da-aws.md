> [!definicao]
>
> Um **datacenter** é um prédio feito para manter computadores ligados. Quem aluga nuvem nunca entra nele, nem sabe o endereço exato. Conhecer por dentro ajuda a entender por que as [zonas](/conceitos/zonas-de-disponibilidade-na-aws) existem.

> [!analogia] O frigorífico
>
> O frigorífico de onde a Jandira compra tem **duas entradas de luz**, gerador no pátio, câmaras separadas por porta pesada e um livro na portaria. Ninguém entra por curiosidade. Lâmpada queima toda semana, e um funcionário troca sem parar nada.

```animacao
frigorifico-aws
```

## Do lado de fora para dentro

**As camadas**

```fluxo
Cerca, câmeras e guarita | ninguém sabe o endereço exato
Portaria | só quem tem motivo registrado e prazo
Salas | separadas, com energia própria
Armários | fileiras de máquinas
Máquinas | desenhadas pela própria AWS
```

Nem o funcionário comum da AWS entra. Quem entra é acompanhado, e o acesso vence.

## Energia

Um servidor não tolera um segundo sem luz. Por isso há três fontes em fila:

1. a **rede elétrica**, às vezes por dois caminhos;
2. **baterias**, que seguram na hora em que ela falha;
3. **geradores** a diesel, que assumem em seguida e duram o que durar o combustível.

Quando uma queda grande vira notícia, com frequência o começo foi aqui: uma troca entre fontes que não saiu como no ensaio.

## Calor

Quase toda a energia que entra vira calor. Ar frio passa pela frente das máquinas e sai quente por trás, em corredores separados. Máquinas de inteligência artificial esquentam tanto que já usam **líquido** no lugar do ar.

## Discos

- Os dados são **cifrados** antes de chegar ao disco, e as chaves ficam em outro lugar.
- Um disco com defeito é **destruído dentro do prédio**. Nenhum sai inteiro.
- Com milhões de discos, sempre há algum quebrando. O S3 foi feito contando com isso, como mostra [11 noves de durabilidade](/conceitos/como-o-s3-guarda-11-noves-de-durabilidade).

## Por que a falha é normal

Uma peça que falha uma vez em cem anos parece perfeita. Com **um milhão** delas, são 10 mil falhas por ano, mais de 27 **por dia**:

```bash
python3 -c "n=1_000_000/100; print(round(n), 'por ano,', round(n/365,1), 'por dia')"
```

```text saída
10000 por ano, 27.4 por dia
```

Essa conta muda o jeito de pensar. Não se constrói a nuvem com peças que não quebram. Constrói-se um **sistema que não nota** quando uma quebra. O seu sistema, em cima dela, precisa do mesmo cuidado.

> [!atencao] Confiar no prédio
>
> "A AWS tem gerador" não protege a sua máquina única. A máquina física onde ela mora pode falhar hoje, e a AWS manda um aviso de [manutenção](/conceitos/avisos-que-afetam-a-sua-conta-na-aws). Um servidor sozinho é uma questão de quando.
