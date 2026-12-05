!ifndef BUILD_UNINSTALLER
!include "LogicLib.nsh"
!include "nsDialogs.nsh"

Var PacketPatrolFolder
Var PacketPatrolDesktopCheckbox
Var PacketPatrolDesktopChoice

!macro customInit
  StrCpy $PacketPatrolDesktopChoice ${BST_CHECKED}
  ReadRegStr $0 SHELL_CONTEXT "${INSTALL_REGISTRY_KEY}" InstallLocation
  ; Keep the desktop preference on an interactive reinstall.
  ${If} $0 != ""
  ${AndIfNot} ${FileExists} "$DESKTOP\${SHORTCUT_NAME}.lnk"
    StrCpy $PacketPatrolDesktopChoice ${BST_UNCHECKED}
  ${EndIf}
!macroend

!macro customInstallMode
  ; Preserve machine-wide upgrades. Fresh installs default to the current account.
  ${If} $hasPerMachineInstallation != "1"
    StrCpy $isForceCurrentInstall "1"
  ${EndIf}
!macroend

!macro customWelcomePage
  !define MUI_WELCOMEPAGE_TITLE "Welcome to ${PRODUCT_NAME} ${VERSION}"
  !define MUI_WELCOMEPAGE_TEXT "Investigate network outages, repair devices, and practise CCNA topics in a simulated office.$\r$\n$\r$\nSelect Next to choose the install folder and desktop shortcut."
  !insertmacro skipPageIfUpdated
  !insertmacro MUI_PAGE_WELCOME
!macroend

!macro customPageAfterChangeDir
  Page custom PacketPatrolFolderShow PacketPatrolFolderLeave
  Page custom PacketPatrolReviewShow PacketPatrolReviewLeave
!macroend

; Honour the wizard checkbox in the standard shortcut creation code.
!undef isNoDesktopShortcut
!define isNoDesktopShortcut '"" PacketPatrolSkipDesktopShortcut ""'

!macro _PacketPatrolSkipDesktopShortcut _a _b _t _f
  ${StdUtils.TestParameter} $R9 "no-desktop-shortcut"
  IfSilent +3
  StrCmp $PacketPatrolDesktopChoice ${BST_UNCHECKED} 0 +2
  StrCpy $R9 "true"
  StrCmp "$R9" "true" "${_t}" "${_f}"
!macroend

!macro customInstall
  ; The previous uninstaller sometimes keeps shortcuts during an upgrade.
  ${IfNot} ${Silent}
  ${AndIf} $PacketPatrolDesktopChoice == ${BST_UNCHECKED}
  ${AndIf} ${FileExists} "$newDesktopLink"
    WinShell::UninstShortcut "$newDesktopLink"
    Delete "$newDesktopLink"
  ${EndIf}
!macroend

!macro customHeader
Function PacketPatrolFolderShow
  ${If} ${isUpdated}
    Abort
  ${EndIf}
  !insertmacro MUI_HEADER_TEXT "Choose where to install" "Use the default folder or select Browse to pick another."
  nsDialogs::Create 1018
  Pop $0
  ${If} $0 == error
    Abort
  ${EndIf}

  ${NSD_CreateLabel} 0 4u 100% 11u "Install ${PRODUCT_NAME} to:"
  Pop $0
  ${NSD_CreateDirRequest} 0 20u 100% 13u "$INSTDIR"
  Pop $PacketPatrolFolder
  ${NSD_CreateBrowseButton} 0 40u 58u 14u "&Browse..."
  Pop $0
  ${NSD_OnClick} $0 PacketPatrolBrowse

  ${If} $installMode == "all"
    ${NSD_CreateLabel} 0 63u 100% 25u "Setup is updating the existing installation for all Windows users."
  ${Else}
    ${NSD_CreateLabel} 0 63u 100% 25u "Setup installs for your Windows account. Choose a folder you have permission to write to."
  ${EndIf}
  Pop $0

  ${NSD_CreateCheckbox} 0 96u 100% 14u "Create a &desktop shortcut"
  Pop $PacketPatrolDesktopCheckbox
  ${NSD_SetState} $PacketPatrolDesktopCheckbox $PacketPatrolDesktopChoice
  nsDialogs::Show
FunctionEnd

Function PacketPatrolBrowse
  Pop $0
  ${NSD_GetText} $PacketPatrolFolder $0
  nsDialogs::SelectFolderDialog "Choose the parent folder for ${PRODUCT_NAME}." "$0"
  Pop $0
  ${If} $0 != error
    ${GetFileName} "$0" $1
    ${If} $1 != "${APP_FILENAME}"
      StrCpy $0 "$0\${APP_FILENAME}"
    ${EndIf}
    ${NSD_SetText} $PacketPatrolFolder "$0"
  ${EndIf}
FunctionEnd

Function PacketPatrolFolderLeave
  ${NSD_GetState} $PacketPatrolDesktopCheckbox $PacketPatrolDesktopChoice
  ${NSD_GetText} $PacketPatrolFolder $0
  System::Call 'shlwapi::PathIsRelativeW(w r0)i.r1'
  ${If} $0 == ""
  ${OrIf} $1 != 0
    MessageBox MB_OK|MB_ICONEXCLAMATION "Choose a full path for the install folder."
    Abort
  ${EndIf}
  ; The destination does not have to exist yet.
  System::Call 'kernel32::GetFullPathNameW(w r0, i ${NSIS_MAX_STRLEN}, w .r2, p 0)i.r1'
  ${If} $1 == 0
  ${OrIf} $1 >= ${NSIS_MAX_STRLEN}
    MessageBox MB_OK|MB_ICONEXCLAMATION "Choose a valid path for the install folder."
    Abort
  ${EndIf}
  StrCpy $0 "$2"
  StrCpy $1 "$0" 1 -1
  ${If} $1 == "\"
    StrCpy $0 "$0" -1
  ${EndIf}
  ${GetRoot} "$0" $1
  ${If} $1 == ""
  ${OrIf} $0 == $1
    MessageBox MB_OK|MB_ICONEXCLAMATION "Choose a folder inside a drive."
    Abort
  ${EndIf}

  ; The uninstaller removes the whole install folder. Keep unrelated files out of it.
  ReadRegStr $2 SHELL_CONTEXT "${INSTALL_REGISTRY_KEY}" InstallLocation
  ${If} $0 != $2
    FindFirst $1 $2 "$0\*"
    ${While} $2 != ""
      ${If} $2 != "."
      ${AndIf} $2 != ".."
        FindClose $1
        MessageBox MB_OK|MB_ICONEXCLAMATION "Choose a new or empty folder for ${PRODUCT_NAME}."
        Abort
      ${EndIf}
      FindNext $1 $2
    ${EndWhile}
    FindClose $1
  ${EndIf}
  StrCpy $INSTDIR "$0"
FunctionEnd

Function PacketPatrolReviewShow
  ${If} ${isUpdated}
    Abort
  ${EndIf}
  !insertmacro MUI_HEADER_TEXT "Ready to install ${PRODUCT_NAME}" "Review the settings for version ${VERSION}."
  nsDialogs::Create 1018
  Pop $0
  ${If} $0 == error
    Abort
  ${EndIf}
  ${NSD_CreateLabel} 0 4u 100% 25u "Select Install to begin. Select Back to change the folder or the desktop shortcut."
  Pop $0
  ${NSD_CreateLabel} 0 38u 100% 11u "Install folder"
  Pop $0
  ${NSD_CreateText} 0 52u 100% 13u "$INSTDIR"
  Pop $0
  SendMessage $0 ${EM_SETREADONLY} 1 0

  StrCpy $1 "Desktop shortcut: No"
  ${If} $PacketPatrolDesktopChoice == ${BST_CHECKED}
    StrCpy $1 "Desktop shortcut: Yes"
  ${EndIf}
  ${NSD_CreateLabel} 0 74u 100% 12u "$1"
  Pop $0
  GetDlgItem $0 $HWNDPARENT 1
  SendMessage $0 ${WM_SETTEXT} 0 "STR:$(^InstallBtn)"
  nsDialogs::Show
FunctionEnd

Function PacketPatrolReviewLeave
  ; Check write permission before handing off to the installer.
  StrCpy $1 "0"
  ${IfNot} ${FileExists} "$INSTDIR\."
    StrCpy $1 "1"
  ${EndIf}
  ClearErrors
  CreateDirectory "$INSTDIR"
  ${IfNot} ${Errors}
    GetTempFileName $0 "$INSTDIR"
  ${EndIf}
  ${If} ${Errors}
    ${If} $1 == "1"
      RMDir "$INSTDIR"
    ${EndIf}
    MessageBox MB_OK|MB_ICONEXCLAMATION "Setup cannot write to this folder. Select Back and choose another location."
    Abort
  ${EndIf}
  Delete "$0"
FunctionEnd
!macroend
!endif
