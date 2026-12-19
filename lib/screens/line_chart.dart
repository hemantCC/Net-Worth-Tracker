import 'package:flutter/material.dart';

/// Minimal line chart, no chart package needed for one line of data.
/// shortcut: no axis labels or touch interaction yet; swap for fl_chart if
/// history features grow.
class NetWorthChart extends StatelessWidget {
  const NetWorthChart(this.series, {super.key});

  final List<double> series;

  @override
  Widget build(BuildContext context) {
    return CustomPaint(painter: _ChartPainter(series, Theme.of(context).colorScheme.primary), size: Size.infinite);
  }
}

class _ChartPainter extends CustomPainter {
  _ChartPainter(this.series, this.color);

  final List<double> series;
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    if (series.length < 2) return;
    final min = series.reduce((a, b) => a < b ? a : b);
    final max = series.reduce((a, b) => a > b ? a : b);
    final span = (max - min) == 0 ? 1.0 : max - min;
    Offset point(int i) => Offset(
          i / (series.length - 1) * size.width,
          8 + (1 - (series[i] - min) / span) * (size.height - 16),
        );

    final path = Path()..moveTo(point(0).dx, point(0).dy);
    for (var i = 1; i < series.length; i++) {
      path.lineTo(point(i).dx, point(i).dy);
    }
    final fill = Path.from(path)
      ..lineTo(size.width, size.height)
      ..lineTo(0, size.height)
      ..close();
    canvas.drawPath(fill, Paint()..color = color.withValues(alpha: 0.15)..style = PaintingStyle.fill);
    canvas.drawPath(path, Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2.5
      ..strokeCap = StrokeCap.round);
    canvas.drawCircle(point(series.length - 1), 4, Paint()..color = color);
  }

  @override
  bool shouldRepaint(_ChartPainter old) => old.series != series;
}
