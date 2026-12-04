# Genera las imágenes optimizadas para la web a partir de las originales.
# Las carpetas "images" y "logo" NO se modifican: todo lo generado va a assets/img.
# Uso (desde la carpeta del proyecto):  powershell -ExecutionPolicy Bypass -File tools\optimizar-imagenes.ps1

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$raiz   = Split-Path -Parent $PSScriptRoot
$origen = Join-Path $raiz 'images'
$logoIn = Join-Path $raiz 'logo\Gemini_Generated_Image.png'
$salida = Join-Path $raiz 'assets\img'
New-Item -ItemType Directory -Force $salida | Out-Null
New-Item -ItemType Directory -Force (Join-Path $salida 'redes') | Out-Null

Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Linq;

public static class Img {
  static ImageCodecInfo Jpeg() { return ImageCodecInfo.GetImageEncoders().First(e => e.MimeType == "image/jpeg"); }

  // Reduce manteniendo proporción: el lado largo queda en maxLado como máximo.
  public static void Redimensionar(string src, string dst, int maxLado, long calidad) {
    using (var img = Image.FromFile(src)) {
      double k = Math.Min(1.0, (double)maxLado / Math.Max(img.Width, img.Height));
      int w = (int)Math.Round(img.Width * k), h = (int)Math.Round(img.Height * k);
      using (var bmp = new Bitmap(w, h, PixelFormat.Format24bppRgb)) {
        using (var g = Graphics.FromImage(bmp)) {
          g.InterpolationMode = InterpolationMode.HighQualityBicubic;
          g.SmoothingMode = SmoothingMode.HighQuality;
          g.PixelOffsetMode = PixelOffsetMode.HighQuality;
          g.DrawImage(img, 0, 0, w, h);
        }
        var ps = new EncoderParameters(1);
        ps.Param[0] = new EncoderParameter(System.Drawing.Imaging.Encoder.Quality, calidad);
        bmp.Save(dst, Jpeg(), ps);
      }
    }
  }

  // Recorta al contenido no transparente (con margen) y guarda PNG con alfa, a un alto dado (0 = sin escalar).
  public static void RecortarPng(string src, string dst, int margen, int altoFinal) {
    using (var bmp = new Bitmap(src)) {
      int w = bmp.Width, h = bmp.Height;
      var data = bmp.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
      int stride = data.Stride; var buf = new byte[stride * h];
      System.Runtime.InteropServices.Marshal.Copy(data.Scan0, buf, 0, buf.Length);
      bmp.UnlockBits(data);
      int minX = w, minY = h, maxX = -1, maxY = -1;
      for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) {
        if (buf[y * stride + x * 4 + 3] > 12) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
      }
      if (maxX < 0) throw new Exception("imagen totalmente transparente: " + src);
      minX = Math.Max(0, minX - margen); minY = Math.Max(0, minY - margen);
      maxX = Math.Min(w - 1, maxX + margen); maxY = Math.Min(h - 1, maxY + margen);
      int cw = maxX - minX + 1, ch = maxY - minY + 1;
      double k = altoFinal > 0 ? (double)altoFinal / ch : 1.0;
      int ow = (int)Math.Round(cw * k), oh = (int)Math.Round(ch * k);
      using (var outp = new Bitmap(ow, oh, PixelFormat.Format32bppArgb)) {
        using (var g = Graphics.FromImage(outp)) {
          g.Clear(Color.Transparent);
          g.InterpolationMode = InterpolationMode.HighQualityBicubic;
          g.SmoothingMode = SmoothingMode.HighQuality;
          g.PixelOffsetMode = PixelOffsetMode.HighQuality;
          g.DrawImage(bmp, new Rectangle(0, 0, ow, oh), new Rectangle(minX, minY, cw, ch), GraphicsUnit.Pixel);
        }
        outp.Save(dst, ImageFormat.Png);
      }
    }
  }

  // Logo cuadrado y centrado (favicon / icono): lado x lado, PNG con alfa.
  public static void CuadradoPng(string src, string dst, int lado, int margen) {
    using (var bmp = new Bitmap(src)) {
      double k = Math.Min((double)(lado - 2 * margen) / bmp.Width, (double)(lado - 2 * margen) / bmp.Height);
      int w = (int)Math.Round(bmp.Width * k), h = (int)Math.Round(bmp.Height * k);
      using (var outp = new Bitmap(lado, lado, PixelFormat.Format32bppArgb)) {
        using (var g = Graphics.FromImage(outp)) {
          g.Clear(Color.Transparent);
          g.InterpolationMode = InterpolationMode.HighQualityBicubic;
          g.SmoothingMode = SmoothingMode.HighQuality;
          g.PixelOffsetMode = PixelOffsetMode.HighQuality;
          g.DrawImage(bmp, (lado - w) / 2, (lado - h) / 2, w, h);
        }
        outp.Save(dst, ImageFormat.Png);
      }
    }
  }
}
'@

# --- Logo ---------------------------------------------------------------
$tmpLogo = Join-Path $salida '_logo-recortado.png'
[Img]::RecortarPng($logoIn, (Join-Path $salida 'logo.png'), 6, 420)        # versión grande (pie de página, nosotros)
[Img]::RecortarPng($logoIn, (Join-Path $salida 'logo-sm.png'), 4, 128)     # cabecera (2x de 64 px)
[Img]::RecortarPng($logoIn, $tmpLogo, 4, 0)
[Img]::CuadradoPng($tmpLogo, (Join-Path $salida 'favicon.png'), 64, 2)
[Img]::CuadradoPng($tmpLogo, (Join-Path $salida 'icono-192.png'), 192, 8)
Remove-Item $tmpLogo -Force

# --- Fotos: origen -> destino, lado largo máximo, calidad JPEG -----------
$fotos = @(
  @{ de = 'a2.jpg';      a = 'hero-barbero.jpg';     lado = 1500; q = 80 },
  @{ de = 'a1.jpg';      a = 'maquina-vintage.jpg';  lado = 1400; q = 80 },
  @{ de = 'b1.jpg';      a = 'retrato-1.jpg';        lado = 800;  q = 82 },
  @{ de = 'b2.jpg';      a = 'retrato-2.jpg';        lado = 800;  q = 82 },
  @{ de = 'b3.jpg';      a = 'retrato-3.jpg';        lado = 800;  q = 82 },
  @{ de = 'ban1.jpg';    a = 'servicio-afeitado.jpg'; lado = 1400; q = 80 },
  @{ de = 'ban2.jpg';    a = 'servicio-corte.jpg';    lado = 1400; q = 80 },
  @{ de = 'banner4.jpg'; a = 'servicio-barba.jpg';    lado = 1400; q = 80 },
  @{ de = 'foto2.jpg';   a = 'servicio-color.jpg';    lado = 1400; q = 80 }
)
foreach ($f in $fotos) {
  $src = Join-Path $origen $f.de
  if (-not (Test-Path $src)) { Write-Warning "No existe $src"; continue }
  [Img]::Redimensionar($src, (Join-Path $salida $f.a), $f.lado, $f.q)
}

# --- Iconos de redes (Instagram se recorta y reduce; los .webp se copian tal cual) ---
$ig = Join-Path $origen 'Instagram-Logo-2016.png'
if (Test-Path $ig) { [Img]::RecortarPng($ig, (Join-Path $salida 'redes\instagram.png'), 0, 128) }
Copy-Item (Join-Path $origen 'facebook_logo_icon_257007.webp') (Join-Path $salida 'redes\facebook.webp') -Force
Copy-Item (Join-Path $origen 'apps_media_youtube_logo_video_multimedia_stream_download_play_clip_icon_182709.webp') (Join-Path $salida 'redes\youtube.webp') -Force

Get-ChildItem $salida -Recurse -File | ForEach-Object { '{0,-40} {1,7} KB' -f $_.FullName.Substring($salida.Length + 1), [math]::Round($_.Length / 1KB) }
