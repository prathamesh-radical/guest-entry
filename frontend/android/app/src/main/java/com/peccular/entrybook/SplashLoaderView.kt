package com.peccular.entrybook

import android.animation.ValueAnimator
import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.SweepGradient
import android.util.AttributeSet
import android.view.View
import android.view.animation.LinearInterpolator

class SplashLoaderView @JvmOverloads constructor(
  context: Context,
  attrs: AttributeSet? = null,
) : View(context, attrs) {
  private var rotation = 0f
  private val density = resources.displayMetrics.density
  private val ringPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
    style = Paint.Style.STROKE
    strokeCap = Paint.Cap.ROUND
  }
  private val ringBounds = RectF()

  private val ringAnimator = ValueAnimator.ofFloat(0f, 360f).apply {
    duration = 900
    repeatCount = ValueAnimator.INFINITE
    interpolator = LinearInterpolator()
    addUpdateListener {
      rotation = it.animatedValue as Float
      invalidate()
    }
  }

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    ringAnimator.start()
  }

  override fun onDetachedFromWindow() {
    ringAnimator.cancel()
    super.onDetachedFromWindow()
  }

  override fun onSizeChanged(width: Int, height: Int, oldWidth: Int, oldHeight: Int) {
    super.onSizeChanged(width, height, oldWidth, oldHeight)

    val diameter = minOf(width, height).toFloat()
    val strokeWidth = 6f * density
    val center = diameter / 2f
    val radius = (diameter - strokeWidth) / 2f
    ringBounds.set(
      center - radius,
      center - radius,
      center + radius,
      center + radius,
    )
    ringPaint.strokeWidth = strokeWidth
    ringPaint.shader = SweepGradient(
      center,
      center,
      intArrayOf(
        Color.TRANSPARENT,
        Color.rgb(98, 36, 255),
        Color.rgb(20, 107, 255),
        Color.rgb(0, 224, 255),
        Color.TRANSPARENT,
      ),
      floatArrayOf(0f, 0.1f, 0.48f, 0.82f, 1f),
    )
  }

  override fun onDraw(canvas: Canvas) {
    val center = minOf(width, height) / 2f
    val checkpoint = canvas.save()
    canvas.rotate(rotation, center, center)
    canvas.drawArc(ringBounds, -90f, 285f, false, ringPaint)
    canvas.restoreToCount(checkpoint)
  }
}
