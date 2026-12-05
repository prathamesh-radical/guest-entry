package com.peccular.entrybook

import android.app.Activity
import android.app.Dialog
import android.graphics.Color
import android.graphics.drawable.ColorDrawable
import android.view.WindowManager

object EntrySplashController {
  private var dialog: Dialog? = null

  fun show(activity: Activity) {
    val splashDialog = Dialog(activity, R.style.EntrySplashTheme)
    splashDialog.setContentView(R.layout.launch_screen)
    splashDialog.setCancelable(false)
    splashDialog.window?.apply {
      setBackgroundDrawable(ColorDrawable(Color.TRANSPARENT))
      setDimAmount(0f)
      clearFlags(WindowManager.LayoutParams.FLAG_DIM_BEHIND)
    }
    dialog = splashDialog
    splashDialog.show()
    splashDialog.window?.setLayout(
      WindowManager.LayoutParams.MATCH_PARENT,
      WindowManager.LayoutParams.MATCH_PARENT,
    )
  }

  fun hide(activity: Activity, onHidden: () -> Unit) {
    activity.runOnUiThread {
      dialog?.dismiss()
      dialog = null
      onHidden()
    }
  }
}
