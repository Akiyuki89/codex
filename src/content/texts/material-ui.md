## O que é?

> [!definicao]
>
> O **Material UI** (MUI) é uma biblioteca de componentes prontos para React, baseada no Material Design, do Google.

```bash
npm install @mui/material @emotion/react @emotion/styled
```

O Emotion é a biblioteca de estilo que ele usa por baixo.

## Componentes básicos

```tsx
import AppBar from "@mui/material/AppBar";
import Button from "@mui/material/Button";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";

export function Topo() {
  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" component="h1" sx={{ flexGrow: 1 }}>
          Loja
        </Typography>
        <Button color="inherit">Entrar</Button>
      </Toolbar>
    </AppBar>
  );
}
```

O botão tem três formas: `text`, `outlined` e `contained`. Os ícones ficam em um pacote à parte, o `@mui/icons-material`.

## Layout

```tsx
<Container maxWidth="md">
  <Grid container spacing={2}>
    <Grid size={{ xs: 12, md: 6 }}>Esquerda</Grid>
    <Grid size={{ xs: 12, md: 6 }}>Direita</Grid>
  </Grid>
</Container>
```

A linha tem **12 colunas**. Aqui, cada item ocupa tudo no celular e metade a partir do tamanho `md`.

> [!atencao] O item xs mudou
>
> Muitos exemplos usam `<Grid item xs={6}>`. Nas versões atuais, isso é ignorado **sem erro**, e o layout quebra. O certo é `<Grid size={6}>`.

Para uma fila simples, com espaço igual entre os itens, o `Stack` basta: `<Stack direction="row" spacing={2}>`.

## Formulários

```tsx
<TextField
  label="E-mail"
  type="email"
  value={email}
  onChange={(evento) => setEmail(evento.target.value)}
  error={Boolean(erro)}
  helperText={erro}
/>
```

O `TextField` já liga o rótulo, o campo e a mensagem de erro. Ele **mostra** o erro, mas quem valida é você.

## Janelas e tabelas

```tsx
<Dialog open={aberto} onClose={fechar} aria-labelledby="titulo-excluir">
  <DialogTitle id="titulo-excluir">Excluir o produto?</DialogTitle>
  <DialogActions>
    <Button onClick={fechar}>Cancelar</Button>
    <Button color="error" onClick={excluir}>Excluir</Button>
  </DialogActions>
</Dialog>
```

O `Dialog` prende o foco, fecha com Escape e devolve o foco ao botão que o abriu. Para dados tabulares, há o `Table`. Se precisar de filtro, ordenação e edição, o caminho é o **MUI X Data Grid**.

## Personalizar

```tsx Um componente
<Button sx={{ mt: 2, borderRadius: 4 }}>Salvar</Button>
```

```tsx O projeto todo
import { createTheme, ThemeProvider } from "@mui/material/styles";

const tema = createTheme({
  colorSchemes: { dark: true },
  palette: { primary: { main: "#0b7a5b" } },
  shape: { borderRadius: 8 },
});

<ThemeProvider theme={tema}>
  <App />
</ThemeProvider>
```

Prefira o **tema** a repetir `sx` em cada tela. No `sx`, `mt: 2` quer dizer duas unidades do espaçamento do tema, e não 2 pixels.

> [!sim] Combina com
>
> Sistemas internos, painéis e protótipos, em que a velocidade vale mais do que uma aparência própria.

> [!nao] Não combina com
>
> Uma marca com visual muito diferente do Material. Você gasta mais tempo desfazendo o padrão do que faria do zero.
