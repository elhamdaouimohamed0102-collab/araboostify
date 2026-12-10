export type LangCode = 'en' | 'fr' | 'ar';

export interface TranslationDict {
  nav: {
    platforms: string;
    howItWorks: string;
    services: string;
    payments: string;
    faq: string;
    support: string;
    login: string;
    createAccount: string;
    dashboard: string;
    adminPanel: string;
    logout: string;
    menu: string;
  };
  controls: {
    selectLanguage: string;
    selectCurrency: string;
    themeAutoShort: string;
    themeDarkShort: string;
    themeLightShort: string;
    themeTitlePrefix: string;
    toggleMenu: string;
    closeMenu: string;
    openMenu: string;
    openProfile: string;
    loadingApp: string;
    generatingQr: string;
  };
  hero: {
    headline: string;
    subtitle: string;
    getStarted: string;
    exploreServices: string;
    statUsers: string;
    statOrders: string;
    statServices: string;
    topTagline: string;
    cardSubtitle: string;
    cardNetworks: string;
    cardReferral: string;
    cardTickets: string;
    visualAlt: string;
  };
  landing: {
    platformsTitle: string;
    platformsSubtitle: string;
    allPlatforms: string;
    howTitle: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
    servicesTitle: string;
    servicesSubtitle: string;
    per1kShort: string;
    featuresTitle: string;
    featuresSubtitle: string;
    feature1Title: string;
    feature1Desc: string;
    feature2Title: string;
    feature2Desc: string;
    feature3Title: string;
    feature3Desc: string;
    feature4Title: string;
    feature4Desc: string;
    paymentsTitle: string;
    paymentsSubtitle: string;
    faqTitle: string;
    contactTitle: string;
    contactSubtitle: string;
    supportDesk247: string;
    contactSentMsg: string;
    contactEmailPlaceholder: string;
    footerTagline: string;
    allRights: string;
  };
  auth: {
    welcomeBack: string;
    signInSubtitle: string;
    emailOrUsername: string;
    password: string;
    signInBtn: string;
    createAccountTitle: string;
    createAccountSubtitle: string;
    username: string;
    email: string;
    referralCodeOptional: string;
    referralPlaceholder: string;
    registerBtn: string;
    adminBadge: string;
    adminPortalTitle: string;
    adminClaimTitle: string;
    adminClaimSubtitle: string;
    adminClaimBtn: string;
    adminPasscodeLabel: string;
    min8CharsHint: string;
    switchToRegister: string;
    switchToLogin: string;
    adminAccessLink: string;
    continueWithGoogle: string;
    orDivider: string;
    loginFailed: string;
    registerFailed: string;
    googleFailed: string;
    adminSetupFailed: string;
    passcodeFailed: string;
  };
  dash: {
    overview: string;
    servicesOrders: string;
    finance: string;
    account: string;
    dashboard: string;
    newOrder: string;
    addBalance: string;
    services: string;
    orderHistory: string;
    referralProgram: string;
    supportTickets: string;
    profile: string;
    settings: string;
    availableBalance: string;
    referralEarnings: string;
    notifications: string;
    markAllRead: string;
    noNotifications: string;
    unread: string;
    read: string;
    totalOrders: string;
    completedOrders: string;
    pendingOrders: string;
    totalSpent: string;
    invitedFriends: string;
    recentOrders: string;
    noOrdersYet: string;
    qtyShort: string;
    selectPlatform: string;
    selectService: string;
    targetLink: string;
    targetLinkPlaceholder: string;
    quantity: string;
    totalPrice: string;
    createOrder: string;
    orderNowBtn: string;
    ratePer1000: string;
    noServicesInCategory: string;
    orderPlacedSuccess: string;
    orderPlacedError: string;
    minMax: string;
    estimatedTime: string;
    providerPaused: string;
    selectPaymentMethod: string;
    depositAmount: string;
    uploadReceipt: string;
    submitDeposit: string;
    beneficiaryName: string;
    phoneNumber: string;
    requestedAmount: string;
    bankAccountRib: string;
    network: string;
    walletAddressTrc20: string;
    creditEquivalent: string;
    txidPlaceholder: string;
    selectReceiptHint: string;
    receiptUploadedHint: string;
    uploading: string;
    noDepositsYet: string;
    viewTicket: string;
    depositIdCol: string;
    methodCol: string;
    noteTicketCol: string;
    minDepositError: string;
    uploadReceiptError: string;
    receiptUploadFailed: string;
    depositSubmitFailed: string;
    cashPlusSubmittedMsg: string;
    depositSubmittedMsg: string;
    copyNumber: string;
    copyRib: string;
    copyWallet: string;
    copyAccount: string;
    accountDetailsLabel: string;
    copied: string;
    txidLabel: string;
    txidCustomPlaceholder: string;
    trc20Warning: string;
    depositHistory: string;
    copyReferralLink: string;
    referralRuleText: string;
    personalReferralLink: string;
    friendsDeposited: string;
    commissionHistory: string;
    userCol: string;
    earnedCol: string;
    noInvitedYet: string;
    friendCol: string;
    depositCol: string;
    commissionCol: string;
    noCommissionsYet: string;
    openNewTicket: string;
    backToTickets: string;
    supportStaff: string;
    youLabel: string;
    replyPlaceholder: string;
    attachmentReady: string;
    attachImage: string;
    screenshotAttached: string;
    attachImageOptional: string;
    noTicketsYet: string;
    category: string;
    subject: string;
    message: string;
    sendTicket: string;
    reply: string;
    saveChanges: string;
    themeLabel: string;
    themeAuto: string;
    themeDark: string;
    themeLight: string;
    languageLabel: string;
    currencyLabel: string;
    orderDetails: string;
    syncStatus: string;
    allStatuses: string;
    providerOrderPrefix: string;
    startCount: string;
    remains: string;
    orderCol: string;
    trackingNumberCol: string;
    targetLinkCol: string;
    serviceCol: string;
    noMatchingOrders: string;
    searchOrdersPlaceholder: string;
    orderPlacedWithTracking: string;
    trackOrderBtn: string;
    trackingProgress: string;
    trackingNote: string;
    copyTracking: string;
    copyLink: string;
    changeAvatar: string;
    walletHistory: string;
    walletCol: string;
    descriptionCol: string;
    balanceAfterCol: string;
    noTransactionsYet: string;
    walletBalance: string;
    walletReferral: string;
    preferencesTitle: string;
    accountSecurityTitle: string;
    profileUpdatedMsg: string;
    changePassword: string;
    currentPasswordPlaceholder: string;
    newPasswordPlaceholder: string;
    updatePasswordBtn: string;
    passwordUpdatedMsg: string;
  };
  admin: {
    consoleTitle: string;
    brandTitle: string;
    customerView: string;
    generalStats: string;
    usersMgmt: string;
    servicesMgmt: string;
    providersMgmt: string;
    ordersMgmt: string;
    depositsMgmt: string;
    paymentsMgmt: string;
    referralsMgmt: string;
    notificationsMgmt: string;
    ticketsMgmt: string;
    transactionsMgmt: string;
    settingsMgmt: string;
    imagesMgmt: string;
    activityLogs: string;
    approve: string;
    reject: string;
    testConnection: string;
    addProvider: string;
    editProvider: string;
    addService: string;
    editService: string;
    publishNotification: string;
    syncAllOrders: string;
    kpiTotalUsers: string;
    kpiTotalOrders: string;
    kpiPendingDeposits: string;
    kpiOpenTickets: string;
    kpiApprovedDeposits: string;
    kpiOrderVolume: string;
    kpiReferralCommissions: string;
    kpiProvidersServices: string;
    colUser: string;
    colRole: string;
    colBalance: string;
    colReferralEarn: string;
    adjustBalance: string;
    suspend: string;
    activate: string;
    adjustBalancePrompt: string;
    apply: string;
    cancel: string;
    balanceUpdatedMsg: string;
    ordersSyncedMsg: string;
    colOrder: string;
    colTracking: string;
    colTargetLink: string;
    colServiceProvider: string;
    colQtyProgress: string;
    colCharge: string;
    internalManual: string;
    searchOrdersPlaceholder: string;
    allOrdersFilter: string;
    trackOrder: string;
    trackingModalTitle: string;
    trackingNumberField: string;
    trackingNoteField: string;
    trackingNotePlaceholder: string;
    saveTrackingBtn: string;
    trackingSavedMsg: string;
    noOrdersMatching: string;
    openTargetLink: string;
    syncProviderBtn: string;
    systemActive: string;
    activeOpt: string;
    disabledOpt: string;
    commissionPct: string;
    minDepositUsd: string;
    saveReferralRules: string;
    referralSavedMsg: string;
    colReferrer: string;
    colFriend: string;
    colDeposit: string;
    colCommission: string;
    colWallet: string;
    colDescription: string;
    colAfter: string;
    platformWebsiteControls: string;
    brandTagline: string;
    supportEmail: string;
    telegramSupportUrl: string;
    whatsappSupportUrl: string;
    userRegistration: string;
    regOpen: string;
    regPaused: string;
    saveWebsiteSettings: string;
    websiteSettingsSavedMsg: string;
    heroVisualLabel: string;
    featureVisualLabel: string;
    adminAvatarLabel: string;
    memberAvatarLabel: string;
    uploadReplacementImage: string;
    updatedSuffix: string;
    colActor: string;
    colAction: string;
    colDetails: string;
    colTime: string;
    providerName: string;
    providerNamePlaceholder: string;
    apiUrlLabel: string;
    apiKeyLabel: string;
    apiKeyPlaceholderNew: string;
    apiKeyPlaceholderEdit: string;
    providerUpdatedMsg: string;
    providerAddedMsg: string;
    providerSaveFailed: string;
    testingApiMsg: string;
    connectedBalanceMsg: string;
    connectionTestFailed: string;
    connectionFailed: string;
    onBadge: string;
    offBadge: string;
    apiBalance: string;
    requestsOkFail: string;
    logsAndOrders: string;
    providerLogsTitle: string;
    colSummary: string;
    colResult: string;
    noApiCallsYet: string;
    platformLabel: string;
    categoryLabel: string;
    serviceNameLabel: string;
    pricePer1kUsdLabel: string;
    minQtyLabel: string;
    maxQtyLabel: string;
    estTimeLabel: string;
    assignedProviderLabel: string;
    externalServiceIdLabel: string;
    descriptionLabel: string;
    uploadServiceImage: string;
    imageUploaded: string;
    colService: string;
    colRate1k: string;
    colAssignedProviderSwitch: string;
    colDepositCode: string;
    colMethodTxid: string;
    colReceipt: string;
    viewProof: string;
    noDepositRequestsFound: string;
    depositApprovedCommissionMsg: string;
    depositApprovedMsg: string;
    depositRejectedMsg: string;
    beneficiaryNetworkLabel: string;
    accountNumberLabel: string;
    savedMethodMsg: string;
    addPaymentMethod: string;
    methodNameEn: string;
    methodNameAr: string;
    methodNameFr: string;
    methodKeyLabel: string;
    methodKeyPlaceholder: string;
    networkBankLabel: string;
    networkBankPlaceholder: string;
    instructionsEn: string;
    instructionsAr: string;
    instructionsFr: string;
    requiresTxidLabel: string;
    showQrLabel: string;
    uploadLogoLabel: string;
    logoUploadedLabel: string;
    paymentMethodAddedMsg: string;
    paymentMethodDeletedMsg: string;
    paymentMethodSaveFailed: string;
    audienceLabel: string;
    allUsersBroadcast: string;
    typeLabel: string;
    titleLabel: string;
    contentLabel: string;
    attachImageOptional: string;
    imageAttached: string;
    allUsersTag: string;
    toUserPrefix: string;
    ticketConversationTitle: string;
    closeTicket: string;
    reopenTicket: string;
    writeAdminReplyPlaceholder: string;
    selectTicketHint: string;
    searchUsersPlaceholder: string;
    allUsersFilter: string;
    noUsersMatching: string;
    searchTicketsPlaceholder: string;
    allTicketsFilter: string;
    noTicketsMatching: string;
  };
  common: {
    status: string;
    amount: string;
    date: string;
    actions: string;
    loading: string;
    search: string;
    close: string;
    save: string;
    delete: string;
    edit: string;
    per1000: string;
    open: string;
    closed: string;
    pending: string;
    approved: string;
    rejected: string;
    completed: string;
    processing: string;
    inProgress: string;
    partial: string;
    answered: string;
    credited: string;
    active: string;
    connected: string;
    suspended: string;
    error: string;
    untested: string;
    cancelled: string;
    failed: string;
  };
}

export const TRANSLATIONS: Record<LangCode, TranslationDict> = {
  en: {
    nav: {
      platforms: 'Platforms',
      howItWorks: 'How It Works',
      services: 'Services',
      payments: 'Payments',
      faq: 'FAQ',
      support: 'Support',
      login: 'Login',
      createAccount: 'Create Account',
      dashboard: 'Dashboard',
      adminPanel: 'Admin Console',
      logout: 'Log out',
      menu: 'Menu',
    },
    controls: {
      selectLanguage: 'Select language',
      selectCurrency: 'Select currency',
      themeAutoShort: 'Auto',
      themeDarkShort: 'Dark',
      themeLightShort: 'Light',
      themeTitlePrefix: 'Theme',
      toggleMenu: 'Toggle navigation menu',
      closeMenu: 'Close navigation menu',
      openMenu: 'Open menu',
      openProfile: 'Open profile',
      loadingApp: 'Loading Araboostify...',
      generatingQr: 'Generating QR...',
    },
    hero: {
      headline: 'Precision Social Media Growth Built for Agencies & Creators',
      subtitle:
        'Automate orders across 13+ social networks with real-time API provider routing, multi-currency deposits via Cash Plus, Bank Transfer, and USDT TRC20, plus 20% referral commissions.',
      getStarted: 'Get Started',
      exploreServices: 'Explore Services',
      statUsers: 'Active Users',
      statOrders: 'Orders Processed',
      statServices: 'Live Services',
      topTagline: 'Cash Plus · Bank Transfer · USDT TRC20',
      cardSubtitle: 'Araboostify Platform',
      cardNetworks: '13+ Networks · Automated API Routing',
      cardReferral: '20% Referral',
      cardTickets: '24/7 Tickets',
      visualAlt: 'Araboostify 3D Digital Media Infrastructure',
    },
    landing: {
      platformsTitle: '13+ Supported Platforms',
      platformsSubtitle:
        'Authentic engagement, streaming plays, channel subscribers, and digital passes from a single unified control panel.',
      allPlatforms: 'All Platforms',
      howTitle: 'How Araboostify Works',
      step1Title: '01. Create Your Account',
      step1Desc:
        'Register in seconds, pick your local currency and language, and access your personalized order dashboard.',
      step2Title: '02. Fund Your Wallet',
      step2Desc:
        'Deposit via Cash Plus, Moroccan Bank Transfer (RIB), or USDT TRC20 with transparent verification.',
      step3Title: '03. Launch & Track Orders',
      step3Desc:
        'Select any platform service, enter your link and quantity, and monitor live provider fulfillment.',
      servicesTitle: 'Live Services & Transparent Pricing',
      servicesSubtitle:
        'Browse real services and live converted rates before creating an account.',
      per1kShort: '/ 1K',
      featuresTitle: 'Engineered for Speed, Control & Security',
      featuresSubtitle:
        'Server-side provider keys, atomic wallet protection, and real-time order synchronization.',
      feature1Title: 'API Provider Routing',
      feature1Desc:
        'Connect multiple external SMM providers with independent ON/OFF switches, live balance checks, and automatic failure refunds.',
      feature2Title: 'Atomic Financial Ledger',
      feature2Desc:
        'Every deposit approval, order deduction, and 20% referral commission runs inside transactional database guards.',
      feature3Title: 'Local & Crypto Payments',
      feature3Desc:
        'Cash Plus, Bank Transfer RIB, and USDT TRC20 verified by receipt and TXID before funds are credited.',
      feature4Title: 'Anti-Fraud Referral Protection',
      feature4Desc:
        'Separate Available Balance and Referral Earnings wallets with duplicate-credit locks and $10 qualifying verification.',
      paymentsTitle: 'Verified Local & Crypto Deposit Methods',
      paymentsSubtitle:
        'Fund your Araboostify balance safely using our verified payment channels.',
      faqTitle: 'Frequently Asked Questions',
      contactTitle: 'Contact & Technical Support',
      contactSubtitle:
        'Need assistance with bulk agency orders, API integration, or deposit verification? Our support desk responds rapidly.',
      supportDesk247: '24/7 Ticket Desk · Automated Status Sync',
      contactSentMsg:
        'Message received. For instant order or payment tracking, please sign in and open a Support Ticket.',
      contactEmailPlaceholder: 'you@domain.com',
      footerTagline: 'Professional Social Media Marketing & Provider Automation Platform.',
      allRights: 'All rights reserved.',
    },
    auth: {
      welcomeBack: 'Welcome back to Araboostify',
      signInSubtitle: 'Sign in with your account credentials to continue.',
      emailOrUsername: 'Email or Username',
      password: 'Password',
      signInBtn: 'Sign In',
      createAccountTitle: 'Create your Araboostify account',
      createAccountSubtitle: 'Start placing automated SMM orders in your local currency.',
      username: 'Username',
      email: 'Email Address',
      referralCodeOptional: 'Referral Code (Optional)',
      referralPlaceholder: 'e.g. ARB1A2B',
      registerBtn: 'Create Account',
      adminBadge: 'Araboostify Admin',
      adminPortalTitle: 'Administrator Access',
      adminClaimTitle: 'Initialize Administrator Account',
      adminClaimSubtitle:
        'Set up the primary Araboostify administrator account. This one-time setup locks automatically once completed.',
      adminClaimBtn: 'Create Administrator Account',
      adminPasscodeLabel: 'Administrator Passcode',
      min8CharsHint: '(min 8 chars)',
      switchToRegister: "Don't have an account? Create one",
      switchToLogin: 'Already have an account? Sign in',
      adminAccessLink: 'Administrator Login',
      continueWithGoogle: 'Continue with Google',
      orDivider: 'or',
      loginFailed: 'Login failed.',
      registerFailed: 'Registration failed.',
      googleFailed: 'Google sign-in failed.',
      adminSetupFailed: 'Admin setup failed.',
      passcodeFailed: 'Passcode sign-in failed.',
    },
    dash: {
      overview: 'Overview',
      servicesOrders: 'Services & Orders',
      finance: 'Finance & Growth',
      account: 'Account',
      dashboard: 'Dashboard',
      newOrder: 'New Order',
      addBalance: 'Add Balance',
      services: 'Services',
      orderHistory: 'Order History',
      referralProgram: 'Referral Program',
      supportTickets: 'Support Tickets',
      profile: 'Profile',
      settings: 'Settings',
      availableBalance: 'Available Balance',
      referralEarnings: 'Referral Earnings',
      notifications: 'Notifications',
      markAllRead: 'Mark all read',
      noNotifications: 'No notifications yet.',
      unread: 'Unread',
      read: 'Read',
      totalOrders: 'Total Orders',
      completedOrders: 'Completed',
      pendingOrders: 'In Progress',
      totalSpent: 'Total Spent',
      invitedFriends: 'Invited Friends',
      recentOrders: 'Recent Orders',
      noOrdersYet: 'No orders placed yet.',
      qtyShort: 'Qty',
      selectPlatform: 'Select Platform',
      selectService: 'Select Service',
      targetLink: 'Target Link or Username',
      targetLinkPlaceholder: 'https://...',
      quantity: 'Quantity',
      totalPrice: 'Total Price',
      createOrder: 'Create Order',
      orderNowBtn: 'Order',
      ratePer1000: 'Rate / 1,000',
      noServicesInCategory: 'No services in this category.',
      orderPlacedSuccess: 'Order {code} placed successfully.',
      orderPlacedError: 'Unable to place order.',
      minMax: 'Min / Max',
      estimatedTime: 'Est. Delivery',
      providerPaused: 'Provider temporarily paused by administrator',
      selectPaymentMethod: 'Select Payment Method',
      depositAmount: 'Deposit Amount',
      uploadReceipt: 'Upload Payment Receipt',
      submitDeposit: 'Submit Deposit Request',
      beneficiaryName: 'Beneficiary Name',
      phoneNumber: 'Phone Number',
      requestedAmount: 'Requested Amount:',
      bankAccountRib: 'Bank Account RIB',
      network: 'Network',
      walletAddressTrc20: 'Wallet Address (TRC20)',
      creditEquivalent: 'Credit Equivalent:',
      txidPlaceholder: 'Enter TRON TRC20 transaction hash...',
      selectReceiptHint: 'Select PNG, JPG, or WEBP receipt image',
      receiptUploadedHint: 'Receipt uploaded — click to replace',
      uploading: 'Uploading...',
      noDepositsYet: 'No deposit requests yet.',
      viewTicket: 'View Ticket',
      depositIdCol: 'ID',
      methodCol: 'Method',
      noteTicketCol: 'Note / Ticket',
      minDepositError: 'Minimum deposit equivalent is $1.00 USD.',
      uploadReceiptError: 'Please upload your payment receipt screenshot first.',
      receiptUploadFailed: 'Receipt upload failed.',
      depositSubmitFailed: 'Deposit submission failed.',
      cashPlusSubmittedMsg:
        'Deposit {code} submitted and support ticket created automatically. Balance credits upon administrator approval.',
      depositSubmittedMsg: 'Deposit {code} submitted for administrator review.',
      copyNumber: 'Copy Phone Number',
      copyRib: 'Copy RIB',
      copyWallet: 'Copy Wallet Address',
      copyAccount: 'Copy Account Details',
      accountDetailsLabel: 'Account / Wallet / ID',
      copied: 'Copied',
      txidLabel: 'Transaction Hash (TXID)',
      txidCustomPlaceholder: 'Enter transaction reference / TXID...',
      trc20Warning:
        'Strictly TRON (TRC20) network only. Transfers on other networks will not be credited.',
      depositHistory: 'Deposit History',
      copyReferralLink: 'Copy Referral Link',
      referralRuleText:
        'Earn {pct}% commission when an invited friend completes a verified deposit of at least ${min} USD.',
      personalReferralLink: 'Personal referral link',
      friendsDeposited: 'Deposited Friends',
      commissionHistory: 'Commission History',
      userCol: 'User',
      earnedCol: 'Earned',
      noInvitedYet: 'No invited friends yet.',
      friendCol: 'Friend',
      depositCol: 'Deposit',
      commissionCol: 'Commission',
      noCommissionsYet: 'No commissions credited yet.',
      openNewTicket: 'Open New Ticket',
      backToTickets: 'Back to Tickets',
      supportStaff: 'Support Staff',
      youLabel: 'You',
      replyPlaceholder: 'Write your reply...',
      attachmentReady: 'Attachment ready',
      attachImage: 'Attach image',
      screenshotAttached: 'Screenshot attached',
      attachImageOptional: 'Attach image (optional)',
      noTicketsYet: 'No support tickets yet.',
      category: 'Category',
      subject: 'Subject',
      message: 'Message',
      sendTicket: 'Submit Ticket',
      reply: 'Send Reply',
      saveChanges: 'Save Changes',
      themeLabel: 'Appearance Mode',
      themeAuto: 'Automatic (System)',
      themeDark: 'Dark Mode',
      themeLight: 'Light Mode',
      languageLabel: 'Interface Language',
      currencyLabel: 'Display Currency',
      orderDetails: 'Order Details',
      syncStatus: 'Sync Provider Status',
      allStatuses: 'All Statuses',
      providerOrderPrefix: 'Provider #',
      startCount: 'Start Count',
      remains: 'Remains',
      orderCol: 'Order',
      trackingNumberCol: 'Tracking #',
      targetLinkCol: 'Target Link / User',
      serviceCol: 'Service',
      noMatchingOrders: 'No matching orders found.',
      searchOrdersPlaceholder: 'Search by tracking #, order #, link, or @username...',
      orderPlacedWithTracking: 'Order {code} placed successfully. Tracking: {tracking}',
      trackOrderBtn: 'Track Order',
      trackingProgress: 'Delivery Progress',
      trackingNote: 'Tracking Update / Note',
      copyTracking: 'Copy Tracking #',
      copyLink: 'Copy Link / User',
      changeAvatar: 'Change Avatar',
      walletHistory: 'Wallet Transaction History',
      walletCol: 'Wallet',
      descriptionCol: 'Description',
      balanceAfterCol: 'Balance After',
      noTransactionsYet: 'No transactions recorded yet.',
      walletBalance: 'Balance',
      walletReferral: 'Referral',
      preferencesTitle: 'Preferences',
      accountSecurityTitle: 'Account Security',
      profileUpdatedMsg: 'Profile updated.',
      changePassword: 'Change Password',
      currentPasswordPlaceholder: 'Current password',
      newPasswordPlaceholder: 'New password (min 6 chars)',
      updatePasswordBtn: 'Update Password',
      passwordUpdatedMsg: 'Password changed successfully.',
    },
    admin: {
      consoleTitle: 'Admin Console',
      brandTitle: 'Araboostify Admin',
      customerView: 'Customer View',
      generalStats: 'General Statistics',
      usersMgmt: 'User Management',
      servicesMgmt: 'Services Management',
      providersMgmt: 'API Providers',
      ordersMgmt: 'Order Management',
      depositsMgmt: 'Deposit Management',
      paymentsMgmt: 'Payment Methods',
      referralsMgmt: 'Referral & Commissions',
      notificationsMgmt: 'Notifications & News',
      ticketsMgmt: 'Support & Tickets',
      transactionsMgmt: 'Earnings & Ledger',
      settingsMgmt: 'Website Settings',
      imagesMgmt: 'Images & Logos',
      activityLogs: 'Activity Logs',
      approve: 'Approve',
      reject: 'Reject',
      testConnection: 'Test API',
      addProvider: 'Add Provider',
      editProvider: 'Edit API Provider',
      addService: 'Add Service',
      editService: 'Edit Service',
      publishNotification: 'Publish Notification',
      syncAllOrders: 'Sync Active Orders',
      kpiTotalUsers: 'Total Users',
      kpiTotalOrders: 'Total Orders',
      kpiPendingDeposits: 'Pending Deposits',
      kpiOpenTickets: 'Open Tickets',
      kpiApprovedDeposits: 'Approved Deposits',
      kpiOrderVolume: 'Order Volume',
      kpiReferralCommissions: 'Referral Commissions',
      kpiProvidersServices: 'Active Providers / Services',
      colUser: 'User',
      colRole: 'Role',
      colBalance: 'Balance',
      colReferralEarn: 'Referral Earn',
      adjustBalance: 'Adjust Balance',
      suspend: 'Suspend',
      activate: 'Activate',
      adjustBalancePrompt: 'Adjust Balance (USD) for User #{id}:',
      apply: 'Apply',
      cancel: 'Cancel',
      balanceUpdatedMsg: 'User balance updated and recorded in audit ledger.',
      ordersSyncedMsg: 'Checked {checked} provider orders; updated {synced}.',
      colOrder: 'Order',
      colTracking: 'Tracking #',
      colTargetLink: 'Client Link / Username',
      colServiceProvider: 'Service / Provider',
      colQtyProgress: 'Qty / Progress',
      colCharge: 'Charge',
      internalManual: 'Internal / Manual',
      searchOrdersPlaceholder: 'Search by tracking #, order #, client link, @username, or user...',
      allOrdersFilter: 'All',
      trackOrder: 'Track / Edit',
      trackingModalTitle: 'Order Tracking & Details',
      trackingNumberField: 'Tracking Number',
      trackingNoteField: 'Tracking Note (Visible to Client)',
      trackingNotePlaceholder: 'e.g. Delivery started smoothly, partial update in progress...',
      saveTrackingBtn: 'Save Tracking & Status',
      trackingSavedMsg: 'Order {code} tracking updated.',
      noOrdersMatching: 'No orders match your search or filter.',
      openTargetLink: 'Open link',
      syncProviderBtn: 'Sync Provider',
      searchUsersPlaceholder: 'Search by username, email, ID, or referral code...',
      allUsersFilter: 'All Users',
      noUsersMatching: 'No users match your search or filter.',
      searchTicketsPlaceholder: 'Search by ticket #, @username, subject, or order ref...',
      allTicketsFilter: 'All Tickets',
      noTicketsMatching: 'No tickets match your search or filter.',
      systemActive: 'System Active',
      activeOpt: 'Active',
      disabledOpt: 'Disabled',
      commissionPct: 'Commission %',
      minDepositUsd: 'Min Deposit (USD)',
      saveReferralRules: 'Save Referral Rules',
      referralSavedMsg: 'Referral settings saved.',
      colReferrer: 'Referrer',
      colFriend: 'Friend',
      colDeposit: 'Deposit',
      colCommission: 'Commission',
      colWallet: 'Wallet',
      colDescription: 'Description',
      colAfter: 'After',
      platformWebsiteControls: 'Platform & Website Controls',
      brandTagline: 'Brand Tagline',
      supportEmail: 'Support Email',
      telegramSupportUrl: 'Telegram Support URL',
      whatsappSupportUrl: 'WhatsApp Support URL',
      userRegistration: 'User Registration',
      regOpen: 'Open',
      regPaused: 'Paused',
      saveWebsiteSettings: 'Save Website Settings',
      websiteSettingsSavedMsg: 'Website settings saved.',
      heroVisualLabel: 'Landing Hero Visual',
      featureVisualLabel: 'Features Showcase Visual',
      adminAvatarLabel: 'Default Admin Avatar',
      memberAvatarLabel: 'Default Member Avatar',
      uploadReplacementImage: 'Upload Replacement Image',
      updatedSuffix: 'updated.',
      colActor: 'Actor',
      colAction: 'Action',
      colDetails: 'Details',
      colTime: 'Time',
      providerName: 'Provider Name',
      providerNamePlaceholder: 'e.g. Peakerr SMM',
      apiUrlLabel: 'API URL (HTTPS)',
      apiKeyLabel: 'API Key (Stored Server-Side Only)',
      apiKeyPlaceholderNew: 'Secret API Key',
      apiKeyPlaceholderEdit: 'Leave masked to keep existing key',
      providerUpdatedMsg: 'Provider updated.',
      providerAddedMsg: 'Provider added.',
      providerSaveFailed: 'Failed to save provider.',
      testingApiMsg: 'Testing provider API...',
      connectedBalanceMsg: 'Connected! Balance: {balance} {currency}',
      connectionTestFailed: 'Connection test failed.',
      connectionFailed: 'Connection failed.',
      onBadge: 'ON',
      offBadge: 'OFF',
      apiBalance: 'API Balance',
      requestsOkFail: 'Requests (OK / Fail)',
      logsAndOrders: 'Logs & Orders',
      providerLogsTitle: 'Provider #{id} Request Logs & Orders',
      colSummary: 'Summary',
      colResult: 'Result',
      noApiCallsYet: 'No API calls logged yet.',
      platformLabel: 'Platform',
      categoryLabel: 'Category',
      serviceNameLabel: 'Service Name',
      pricePer1kUsdLabel: 'Price / 1K (USD)',
      minQtyLabel: 'Min Qty',
      maxQtyLabel: 'Max Qty',
      estTimeLabel: 'Est. Time',
      assignedProviderLabel: 'Assigned Provider',
      externalServiceIdLabel: 'External Service ID',
      descriptionLabel: 'Description',
      uploadServiceImage: 'Upload Service Image',
      imageUploaded: 'Image uploaded',
      colService: 'Service',
      colRate1k: 'Rate / 1K',
      colAssignedProviderSwitch: 'Assigned Provider (Switchable)',
      colDepositCode: 'Deposit',
      colMethodTxid: 'Method / TXID',
      colReceipt: 'Receipt',
      viewProof: 'View Proof',
      noDepositRequestsFound: 'No deposit requests found.',
      depositApprovedCommissionMsg:
        'Deposit approved & ${amount} referral commission credited.',
      depositApprovedMsg: 'Deposit approved and balance credited.',
      depositRejectedMsg: 'Deposit rejected.',
      beneficiaryNetworkLabel: 'Beneficiary / Network',
      accountNumberLabel: 'Phone / RIB / Wallet Address',
      savedMethodMsg: 'Saved {name} configuration.',
      addPaymentMethod: 'Add New Payment Method',
      methodNameEn: 'Method Name (EN)',
      methodNameAr: 'Method Name (AR)',
      methodNameFr: 'Method Name (FR)',
      methodKeyLabel: 'Method Key (ID)',
      methodKeyPlaceholder: 'e.g. wafacash or binance_pay',
      networkBankLabel: 'Network / Bank / Type',
      networkBankPlaceholder: 'e.g. Binance Pay ID',
      instructionsEn: 'Instructions (EN)',
      instructionsAr: 'Instructions (AR)',
      instructionsFr: 'Instructions (FR)',
      requiresTxidLabel: 'Require TXID / Reference',
      showQrLabel: 'Show QR Code',
      uploadLogoLabel: 'Upload Logo (optional)',
      logoUploadedLabel: 'Logo uploaded',
      paymentMethodAddedMsg: 'Payment method {name} added.',
      paymentMethodDeletedMsg: 'Payment method deleted.',
      paymentMethodSaveFailed: 'Failed to save payment method.',
      audienceLabel: 'Audience',
      allUsersBroadcast: 'All Users (Broadcast)',
      typeLabel: 'Type',
      titleLabel: 'Title',
      contentLabel: 'Content',
      attachImageOptional: 'Attach Image (optional)',
      imageAttached: 'Image attached',
      allUsersTag: 'All Users',
      toUserPrefix: 'To:',
      ticketConversationTitle: 'Ticket #{id} Conversation',
      closeTicket: 'Close Ticket',
      reopenTicket: 'Reopen',
      writeAdminReplyPlaceholder: 'Write admin reply...',
      selectTicketHint: 'Select a support ticket to view conversation and reply.',
    },
    common: {
      status: 'Status',
      amount: 'Amount',
      date: 'Date',
      actions: 'Actions',
      loading: 'Loading...',
      search: 'Search...',
      close: 'Close',
      save: 'Save',
      delete: 'Delete',
      edit: 'Edit',
      per1000: 'per 1,000',
      open: 'Open',
      closed: 'Closed',
      pending: 'Pending',
      approved: 'Approved',
      rejected: 'Rejected',
      completed: 'Completed',
      processing: 'Processing',
      inProgress: 'In Progress',
      partial: 'Partial',
      answered: 'Answered',
      credited: 'Credited',
      active: 'Active',
      connected: 'Connected',
      suspended: 'Suspended',
      error: 'Error',
      untested: 'Untested',
      cancelled: 'Cancelled',
      failed: 'Failed',
    },
  },
  fr: {
    nav: {
      platforms: 'Plateformes',
      howItWorks: 'Fonctionnement',
      services: 'Services',
      payments: 'Paiements',
      faq: 'FAQ',
      support: 'Support',
      login: 'Connexion',
      createAccount: 'Créer un compte',
      dashboard: 'Tableau de bord',
      adminPanel: 'Console Admin',
      logout: 'Déconnexion',
      menu: 'Menu',
    },
    controls: {
      selectLanguage: 'Choisir la langue',
      selectCurrency: 'Choisir la devise',
      themeAutoShort: 'Auto',
      themeDarkShort: 'Sombre',
      themeLightShort: 'Clair',
      themeTitlePrefix: 'Thème',
      toggleMenu: 'Afficher ou masquer le menu',
      closeMenu: 'Fermer le menu de navigation',
      openMenu: 'Ouvrir le menu',
      openProfile: 'Ouvrir le profil',
      loadingApp: 'Chargement d’Araboostify...',
      generatingQr: 'Génération du QR...',
    },
    hero: {
      headline: 'Croissance Sociale de Précision pour Agences & Créateurs',
      subtitle:
        'Automatisez vos commandes sur 13+ réseaux sociaux avec routage API temps réel, dépôts multi-devises via Cash Plus, Virement Bancaire et USDT TRC20, et 20% de commission de parrainage.',
      getStarted: 'Commencer',
      exploreServices: 'Explorer les services',
      statUsers: 'Utilisateurs Actifs',
      statOrders: 'Commandes Traitées',
      statServices: 'Services Disponibles',
      topTagline: 'Cash Plus · Virement Bancaire · USDT TRC20',
      cardSubtitle: 'Plateforme Araboostify',
      cardNetworks: '13+ Réseaux · Routage API Automatisé',
      cardReferral: '20% Parrainage',
      cardTickets: 'Tickets 24/7',
      visualAlt: 'Infrastructure numérique 3D Araboostify',
    },
    landing: {
      platformsTitle: '13+ Plateformes Supportées',
      platformsSubtitle:
        'Engagement authentique, écoutes streaming, abonnés et passes numériques depuis un espace unifié.',
      allPlatforms: 'Toutes les plateformes',
      howTitle: 'Comment fonctionne Araboostify',
      step1Title: '01. Créez votre compte',
      step1Desc:
        'Inscrivez-vous en quelques secondes, choisissez votre devise et langue, et accédez au tableau de bord.',
      step2Title: '02. Rechargez votre solde',
      step2Desc:
        'Déposez via Cash Plus, Virement Bancaire (RIB) ou USDT TRC20 avec vérification transparente.',
      step3Title: '03. Lancez & Suivez',
      step3Desc:
        'Sélectionnez un service, saisissez le lien et la quantité, et suivez l’exécution en direct.',
      servicesTitle: 'Services & Tarifs en Direct',
      servicesSubtitle:
        'Consultez les services disponibles et les tarifs convertis avant même de vous inscrire.',
      per1kShort: '/ 1K',
      featuresTitle: 'Conçu pour la Rapidité, le Contrôle et la Sécurité',
      featuresSubtitle:
        'Clés API protégées côté serveur, transactions atomiques et synchronisation en direct.',
      feature1Title: 'Routage Fournisseurs API',
      feature1Desc:
        'Connectez plusieurs fournisseurs SMM externes avec activation ON/OFF, solde en direct et remboursement automatique en cas d’échec.',
      feature2Title: 'Registre Financier Atomique',
      feature2Desc:
        'Chaque validation de dépôt, débit de commande et commission de parrainage de 20% s’exécute dans des transactions sécurisées.',
      feature3Title: 'Paiements Locaux & Crypto',
      feature3Desc:
        'Cash Plus, Virement Bancaire RIB et USDT TRC20 vérifiés par reçu et TXID avant crédit du solde.',
      feature4Title: 'Protection Anti-Fraude Parrainage',
      feature4Desc:
        'Portefeuilles séparés pour le Solde Disponible et les Gains de Parrainage avec verrouillage anti-doublon et seuil de 10 USD.',
      paymentsTitle: 'Méthodes de Dépôt Vérifiées',
      paymentsSubtitle:
        'Alimentez votre compte Araboostify via nos canaux de paiement vérifiés.',
      faqTitle: 'Questions Fréquentes',
      contactTitle: 'Contact & Support Technique',
      contactSubtitle:
        'Besoin d’aide pour des commandes en volume, une intégration API ou un dépôt ? Notre équipe répond rapidement.',
      supportDesk247: 'Support Tickets 24/7 · Synchronisation Automatique',
      contactSentMsg:
        'Message reçu. Pour un suivi immédiat de vos commandes ou dépôts, veuillez vous connecter et ouvrir un ticket support.',
      contactEmailPlaceholder: 'vous@domaine.com',
      footerTagline: 'Plateforme Professionnelle de Marketing Social & Automatisation API.',
      allRights: 'Tous droits réservés.',
    },
    auth: {
      welcomeBack: 'Bon retour sur Araboostify',
      signInSubtitle: 'Connectez-vous avec vos identifiants pour continuer.',
      emailOrUsername: 'E-mail ou Nom d’utilisateur',
      password: 'Mot de passe',
      signInBtn: 'Se connecter',
      createAccountTitle: 'Créer votre compte Araboostify',
      createAccountSubtitle: 'Lancez vos commandes SMM dans votre devise locale.',
      username: 'Nom d’utilisateur',
      email: 'Adresse e-mail',
      referralCodeOptional: 'Code de parrainage (Optionnel)',
      referralPlaceholder: 'ex. ARB1A2B',
      registerBtn: 'Créer un compte',
      adminBadge: 'Administration Araboostify',
      adminPortalTitle: 'Accès Administrateur',
      adminClaimTitle: 'Initialiser le compte Administrateur',
      adminClaimSubtitle:
        'Configurez le premier compte administrateur Araboostify. Cette configuration unique est verrouillée ensuite.',
      adminClaimBtn: 'Créer le compte Administrateur',
      adminPasscodeLabel: 'Code Administrateur',
      min8CharsHint: '(min 8 car.)',
      switchToRegister: 'Pas encore de compte ? Inscrivez-vous',
      switchToLogin: 'Déjà inscrit ? Connectez-vous',
      adminAccessLink: 'Connexion Administrateur',
      continueWithGoogle: 'Continuer avec Google',
      orDivider: 'ou',
      loginFailed: 'Échec de connexion.',
      registerFailed: 'Échec de l’inscription.',
      googleFailed: 'Échec de la connexion Google.',
      adminSetupFailed: 'Échec de la configuration administrateur.',
      passcodeFailed: 'Échec de connexion par code d’accès.',
    },
    dash: {
      overview: 'Aperçu',
      servicesOrders: 'Services & Commandes',
      finance: 'Finance & Croissance',
      account: 'Compte',
      dashboard: 'Tableau de bord',
      newOrder: 'Nouvelle commande',
      addBalance: 'Ajouter du solde',
      services: 'Services',
      orderHistory: 'Historique commandes',
      referralProgram: 'Parrainage 20%',
      supportTickets: 'Tickets Support',
      profile: 'Profil',
      settings: 'Paramètres',
      availableBalance: 'Solde Disponible',
      referralEarnings: 'Gains Parrainage',
      notifications: 'Notifications',
      markAllRead: 'Tout marquer lu',
      noNotifications: 'Aucune notification.',
      unread: 'Non lu',
      read: 'Lu',
      totalOrders: 'Total Commandes',
      completedOrders: 'Terminées',
      pendingOrders: 'En cours',
      totalSpent: 'Total Dépensé',
      invitedFriends: 'Amis Invités',
      recentOrders: 'Commandes Récentes',
      noOrdersYet: 'Aucune commande passée pour le moment.',
      qtyShort: 'Qté',
      selectPlatform: 'Choisir la plateforme',
      selectService: 'Choisir le service',
      targetLink: 'Lien cible ou identifiant',
      targetLinkPlaceholder: 'https://...',
      quantity: 'Quantité',
      totalPrice: 'Prix Total',
      createOrder: 'Passer la commande',
      orderNowBtn: 'Commander',
      ratePer1000: 'Tarif / 1 000',
      noServicesInCategory: 'Aucun service dans cette catégorie.',
      orderPlacedSuccess: 'Commande {code} passée avec succès.',
      orderPlacedError: 'Impossible de passer la commande.',
      minMax: 'Min / Max',
      estimatedTime: 'Délai estimé',
      providerPaused: 'Fournisseur temporairement suspendu par l’administrateur',
      selectPaymentMethod: 'Méthode de paiement',
      depositAmount: 'Montant du dépôt',
      uploadReceipt: 'Téléverser le reçu',
      submitDeposit: 'Envoyer la demande de dépôt',
      beneficiaryName: 'Nom du bénéficiaire',
      phoneNumber: 'Numéro de téléphone',
      requestedAmount: 'Montant demandé :',
      bankAccountRib: 'RIB Bancaire',
      network: 'Réseau',
      walletAddressTrc20: 'Adresse du portefeuille (TRC20)',
      creditEquivalent: 'Équivalent crédité :',
      txidPlaceholder: 'Saisissez le hash de transaction TRON TRC20...',
      selectReceiptHint: 'Sélectionnez une image PNG, JPG ou WEBP du reçu',
      receiptUploadedHint: 'Reçu téléversé — cliquez pour remplacer',
      uploading: 'Téléversement...',
      noDepositsYet: 'Aucune demande de dépôt pour le moment.',
      viewTicket: 'Voir le ticket',
      depositIdCol: 'Réf.',
      methodCol: 'Méthode',
      noteTicketCol: 'Note / Ticket',
      minDepositError: 'Le dépôt minimum équivalent est de 1,00 $ USD.',
      uploadReceiptError: 'Veuillez d’abord téléverser la capture du reçu de paiement.',
      receiptUploadFailed: 'Échec du téléversement du reçu.',
      depositSubmitFailed: 'Échec de l’envoi du dépôt.',
      cashPlusSubmittedMsg:
        'Dépôt {code} envoyé et ticket support créé automatiquement. Le solde sera crédité après validation.',
      depositSubmittedMsg: 'Dépôt {code} envoyé pour vérification par l’administrateur.',
      copyNumber: 'Copier le numéro',
      copyRib: 'Copier le RIB',
      copyWallet: 'Copier l’adresse',
      copyAccount: 'Copier les coordonnées',
      accountDetailsLabel: 'Compte / Portefeuille / ID',
      copied: 'Copié',
      txidLabel: 'Hash de transaction (TXID)',
      txidCustomPlaceholder: 'Saisissez la référence / TXID...',
      trc20Warning:
        'Uniquement sur le réseau TRON (TRC20). Les autres réseaux ne seront pas crédités.',
      depositHistory: 'Historique des dépôts',
      copyReferralLink: 'Copier le lien de parrainage',
      referralRuleText:
        'Gagnez {pct}% de commission lorsqu’un ami invité effectue un dépôt vérifié d’au moins {min} $ USD.',
      personalReferralLink: 'Lien de parrainage personnel',
      friendsDeposited: 'Amis ayant déposé',
      commissionHistory: 'Historique des commissions',
      userCol: 'Utilisateur',
      earnedCol: 'Gagné',
      noInvitedYet: 'Aucun ami invité pour le moment.',
      friendCol: 'Ami',
      depositCol: 'Dépôt',
      commissionCol: 'Commission',
      noCommissionsYet: 'Aucune commission créditée pour le moment.',
      openNewTicket: 'Ouvrir un ticket',
      backToTickets: 'Retour aux tickets',
      supportStaff: 'Équipe Support',
      youLabel: 'Vous',
      replyPlaceholder: 'Écrivez votre réponse...',
      attachmentReady: 'Pièce jointe prête',
      attachImage: 'Joindre une image',
      screenshotAttached: 'Capture jointe',
      attachImageOptional: 'Joindre une image (optionnel)',
      noTicketsYet: 'Aucun ticket support pour le moment.',
      category: 'Catégorie',
      subject: 'Sujet',
      message: 'Message',
      sendTicket: 'Envoyer le ticket',
      reply: 'Répondre',
      saveChanges: 'Enregistrer',
      themeLabel: 'Apparence',
      themeAuto: 'Automatique (Système)',
      themeDark: 'Mode Sombre',
      themeLight: 'Mode Clair',
      languageLabel: 'Langue de l’interface',
      currencyLabel: 'Devise d’affichage',
      orderDetails: 'Détails de commande',
      syncStatus: 'Synchroniser le statut',
      allStatuses: 'Tous les statuts',
      providerOrderPrefix: 'Fournisseur #',
      startCount: 'Compteur initial',
      remains: 'Restant',
      orderCol: 'Commande',
      trackingNumberCol: 'N° de suivi',
      targetLinkCol: 'Lien / Utilisateur',
      serviceCol: 'Service',
      noMatchingOrders: 'Aucune commande correspondante.',
      searchOrdersPlaceholder: 'Rechercher par N° suivi, commande, lien ou @pseudo...',
      orderPlacedWithTracking: 'Commande {code} créée avec succès. Suivi : {tracking}',
      trackOrderBtn: 'Suivre la commande',
      trackingProgress: 'Progression de livraison',
      trackingNote: 'Note de suivi',
      copyTracking: 'Copier N° suivi',
      copyLink: 'Copier lien / pseudo',
      changeAvatar: 'Changer l’avatar',
      walletHistory: 'Historique des transactions du portefeuille',
      walletCol: 'Portefeuille',
      descriptionCol: 'Description',
      balanceAfterCol: 'Solde après',
      noTransactionsYet: 'Aucune transaction enregistrée pour le moment.',
      walletBalance: 'Solde',
      walletReferral: 'Parrainage',
      preferencesTitle: 'Préférences',
      accountSecurityTitle: 'Sécurité du compte',
      profileUpdatedMsg: 'Profil mis à jour.',
      changePassword: 'Changer le mot de passe',
      currentPasswordPlaceholder: 'Mot de passe actuel',
      newPasswordPlaceholder: 'Nouveau mot de passe (min 6 car.)',
      updatePasswordBtn: 'Mettre à jour le mot de passe',
      passwordUpdatedMsg: 'Mot de passe modifié avec succès.',
    },
    admin: {
      consoleTitle: 'Console Admin',
      brandTitle: 'Araboostify Admin',
      customerView: 'Vue Client',
      generalStats: 'Statistiques Générales',
      usersMgmt: 'Gestion Utilisateurs',
      servicesMgmt: 'Gestion Services',
      providersMgmt: 'Fournisseurs API',
      ordersMgmt: 'Gestion Commandes',
      depositsMgmt: 'Gestion Dépôts',
      paymentsMgmt: 'Méthodes de Paiement',
      referralsMgmt: 'Parrainage & Commissions',
      notificationsMgmt: 'Notifications & Actualités',
      ticketsMgmt: 'Support & Tickets',
      transactionsMgmt: 'Revenus & Transactions',
      settingsMgmt: 'Paramètres du Site',
      imagesMgmt: 'Images & Logos',
      activityLogs: 'Journal d’Activité',
      approve: 'Approuver',
      reject: 'Rejeter',
      testConnection: 'Tester API',
      addProvider: 'Ajouter Fournisseur',
      editProvider: 'Modifier Fournisseur API',
      addService: 'Ajouter Service',
      editService: 'Modifier le service',
      publishNotification: 'Publier Notification',
      syncAllOrders: 'Synchroniser Commandes',
      kpiTotalUsers: 'Total Utilisateurs',
      kpiTotalOrders: 'Total Commandes',
      kpiPendingDeposits: 'Dépôts en Attente',
      kpiOpenTickets: 'Tickets Ouverts',
      kpiApprovedDeposits: 'Dépôts Approuvés',
      kpiOrderVolume: 'Volume Commandes',
      kpiReferralCommissions: 'Commissions Parrainage',
      kpiProvidersServices: 'Fournisseurs / Services Actifs',
      colUser: 'Utilisateur',
      colRole: 'Rôle',
      colBalance: 'Solde',
      colReferralEarn: 'Gains Parrainage',
      adjustBalance: 'Ajuster Solde',
      suspend: 'Suspendre',
      activate: 'Activer',
      adjustBalancePrompt: 'Ajuster le solde (USD) pour l’utilisateur #{id} :',
      apply: 'Appliquer',
      cancel: 'Annuler',
      balanceUpdatedMsg: 'Solde utilisateur mis à jour et enregistré dans le journal.',
      ordersSyncedMsg: '{checked} commandes vérifiées ; {synced} mises à jour.',
      colOrder: 'Commande',
      colTracking: 'N° de suivi',
      colTargetLink: 'Lien / Pseudo client',
      colServiceProvider: 'Service / Fournisseur',
      colQtyProgress: 'Qté / Suivi',
      colCharge: 'Montant',
      internalManual: 'Interne / Manuel',
      searchOrdersPlaceholder: 'Rechercher par N° suivi, commande, lien, @pseudo ou client...',
      allOrdersFilter: 'Toutes',
      trackOrder: 'Suivre / Modifier',
      trackingModalTitle: 'Suivi & Détails de Commande',
      trackingNumberField: 'Numéro de suivi',
      trackingNoteField: 'Note de suivi (Visible par le client)',
      trackingNotePlaceholder: 'ex. Livraison démarrée, envoi progressif en cours...',
      saveTrackingBtn: 'Enregistrer le suivi',
      trackingSavedMsg: 'Suivi de la commande {code} mis à jour.',
      noOrdersMatching: 'Aucune commande ne correspond à votre recherche.',
      openTargetLink: 'Ouvrir le lien',
      syncProviderBtn: 'Synchroniser',
      searchUsersPlaceholder: 'Rechercher par pseudo, e-mail, ID ou code parrainage...',
      allUsersFilter: 'Tous',
      noUsersMatching: 'Aucun utilisateur ne correspond à votre recherche.',
      searchTicketsPlaceholder: 'Rechercher par N° ticket, @pseudo, sujet ou réf. commande...',
      allTicketsFilter: 'Tous',
      noTicketsMatching: 'Aucun ticket ne correspond à votre recherche.',
      systemActive: 'Système Actif',
      activeOpt: 'Actif',
      disabledOpt: 'Désactivé',
      commissionPct: 'Commission %',
      minDepositUsd: 'Dépôt Min (USD)',
      saveReferralRules: 'Enregistrer Règles Parrainage',
      referralSavedMsg: 'Paramètres de parrainage enregistrés.',
      colReferrer: 'Parrain',
      colFriend: 'Filleul',
      colDeposit: 'Dépôt',
      colCommission: 'Commission',
      colWallet: 'Portefeuille',
      colDescription: 'Description',
      colAfter: 'Solde Après',
      platformWebsiteControls: 'Contrôles Plateforme & Site Web',
      brandTagline: 'Slogan de la marque',
      supportEmail: 'E-mail du support',
      telegramSupportUrl: 'Lien Support Telegram',
      whatsappSupportUrl: 'Lien Support WhatsApp',
      userRegistration: 'Inscription Utilisateurs',
      regOpen: 'Ouverte',
      regPaused: 'Suspendue',
      saveWebsiteSettings: 'Enregistrer Paramètres du Site',
      websiteSettingsSavedMsg: 'Paramètres du site enregistrés.',
      heroVisualLabel: 'Visuel Principal d’Accueil',
      featureVisualLabel: 'Visuel Section Fonctionnalités',
      adminAvatarLabel: 'Avatar Admin par Défaut',
      memberAvatarLabel: 'Avatar Membre par Défaut',
      uploadReplacementImage: 'Téléverser Nouvelle Image',
      updatedSuffix: 'mis à jour.',
      colActor: 'Acteur',
      colAction: 'Action',
      colDetails: 'Détails',
      colTime: 'Date / Heure',
      providerName: 'Nom du fournisseur',
      providerNamePlaceholder: 'ex. Peakerr SMM',
      apiUrlLabel: 'URL API (HTTPS)',
      apiKeyLabel: 'Clé API (Stockée côté serveur)',
      apiKeyPlaceholderNew: 'Clé API secrète',
      apiKeyPlaceholderEdit: 'Laisser masqué pour conserver la clé actuelle',
      providerUpdatedMsg: 'Fournisseur mis à jour.',
      providerAddedMsg: 'Fournisseur ajouté.',
      providerSaveFailed: 'Échec de l’enregistrement du fournisseur.',
      testingApiMsg: 'Test de l’API fournisseur en cours...',
      connectedBalanceMsg: 'Connecté ! Solde : {balance} {currency}',
      connectionTestFailed: 'Le test de connexion a échoué.',
      connectionFailed: 'Échec de connexion.',
      onBadge: 'ACTIF',
      offBadge: 'INACTIF',
      apiBalance: 'Solde API',
      requestsOkFail: 'Requêtes (OK / Échec)',
      logsAndOrders: 'Journaux & Commandes',
      providerLogsTitle: 'Journaux API & Commandes — Fournisseur #{id}',
      colSummary: 'Résumé',
      colResult: 'Résultat',
      noApiCallsYet: 'Aucun appel API enregistré pour le moment.',
      platformLabel: 'Plateforme',
      categoryLabel: 'Catégorie',
      serviceNameLabel: 'Nom du service',
      pricePer1kUsdLabel: 'Prix / 1K (USD)',
      minQtyLabel: 'Qté Min',
      maxQtyLabel: 'Qté Max',
      estTimeLabel: 'Délai estimé',
      assignedProviderLabel: 'Fournisseur assigné',
      externalServiceIdLabel: 'ID Service Externe',
      descriptionLabel: 'Description',
      uploadServiceImage: 'Téléverser Image du Service',
      imageUploaded: 'Image téléversée',
      colService: 'Service',
      colRate1k: 'Tarif / 1K',
      colAssignedProviderSwitch: 'Fournisseur Assigné (Modifiable)',
      colDepositCode: 'Dépôt',
      colMethodTxid: 'Méthode / TXID',
      colReceipt: 'Reçu',
      viewProof: 'Voir Justificatif',
      noDepositRequestsFound: 'Aucune demande de dépôt trouvée.',
      depositApprovedCommissionMsg:
        'Dépôt approuvé et {amount} $ de commission parrainage crédités.',
      depositApprovedMsg: 'Dépôt approuvé et solde crédité.',
      depositRejectedMsg: 'Dépôt rejeté.',
      beneficiaryNetworkLabel: 'Bénéficiaire / Réseau',
      accountNumberLabel: 'Téléphone / RIB / Adresse Portefeuille',
      savedMethodMsg: 'Configuration {name} enregistrée.',
      addPaymentMethod: 'Ajouter une méthode de paiement',
      methodNameEn: 'Nom (EN)',
      methodNameAr: 'Nom (AR)',
      methodNameFr: 'Nom (FR)',
      methodKeyLabel: 'Identifiant (Key)',
      methodKeyPlaceholder: 'ex. wafacash ou binance_pay',
      networkBankLabel: 'Réseau / Banque / Type',
      networkBankPlaceholder: 'ex. Binance Pay ID',
      instructionsEn: 'Instructions (EN)',
      instructionsAr: 'Instructions (AR)',
      instructionsFr: 'Instructions (FR)',
      requiresTxidLabel: 'Exiger un TXID / Référence',
      showQrLabel: 'Afficher le QR Code',
      uploadLogoLabel: 'Téléverser Logo (optionnel)',
      logoUploadedLabel: 'Logo téléversé',
      paymentMethodAddedMsg: 'Méthode de paiement {name} ajoutée.',
      paymentMethodDeletedMsg: 'Méthode de paiement supprimée.',
      paymentMethodSaveFailed: 'Échec de l’enregistrement de la méthode.',
      audienceLabel: 'Destinataires',
      allUsersBroadcast: 'Tous les utilisateurs (Diffusion)',
      typeLabel: 'Type',
      titleLabel: 'Titre',
      contentLabel: 'Contenu',
      attachImageOptional: 'Joindre Image (optionnel)',
      imageAttached: 'Image jointe',
      allUsersTag: 'Tous les utilisateurs',
      toUserPrefix: 'À :',
      ticketConversationTitle: 'Conversation Ticket #{id}',
      closeTicket: 'Fermer le ticket',
      reopenTicket: 'Rouvrir',
      writeAdminReplyPlaceholder: 'Écrire une réponse admin...',
      selectTicketHint: 'Sélectionnez un ticket support pour voir et répondre.',
    },
    common: {
      status: 'Statut',
      amount: 'Montant',
      date: 'Date',
      actions: 'Actions',
      loading: 'Chargement...',
      search: 'Rechercher...',
      close: 'Fermer',
      save: 'Enregistrer',
      delete: 'Supprimer',
      edit: 'Modifier',
      per1000: 'pour 1 000',
      open: 'Ouvert',
      closed: 'Fermé',
      pending: 'En attente',
      approved: 'Approuvé',
      rejected: 'Rejeté',
      completed: 'Terminé',
      processing: 'En traitement',
      inProgress: 'En cours',
      partial: 'Partiel',
      answered: 'Répondu',
      credited: 'Crédité',
      active: 'Actif',
      connected: 'Connecté',
      suspended: 'Suspendu',
      error: 'Erreur',
      untested: 'Non testé',
      cancelled: 'Annulé',
      failed: 'Échoué',
    },
  },
  ar: {
    nav: {
      platforms: 'المنصات',
      howItWorks: 'كيف يعمل',
      services: 'الخدمات',
      payments: 'طرق الدفع',
      faq: 'الأسئلة الشائعة',
      support: 'الدعم الفني',
      login: 'تسجيل الدخول',
      createAccount: 'إنشاء حساب',
      dashboard: 'لوحة التحكم',
      adminPanel: 'لوحة الإدارة',
      logout: 'تسجيل الخروج',
      menu: 'القائمة',
    },
    controls: {
      selectLanguage: 'اختر اللغة',
      selectCurrency: 'اختر العملة',
      themeAutoShort: 'تلقائي',
      themeDarkShort: 'داكن',
      themeLightShort: 'فاتح',
      themeTitlePrefix: 'المظهر',
      toggleMenu: 'فتح أو إغلاق القائمة',
      closeMenu: 'إغلاق قائمة التنقل',
      openMenu: 'فتح القائمة',
      openProfile: 'فتح الملف الشخصي',
      loadingApp: 'جارٍ تحميل Araboostify...',
      generatingQr: 'جارٍ إنشاء رمز QR...',
    },
    hero: {
      headline: 'نمو احترافي لحسابات التواصل الاجتماعي وإدارة الطلبات بدقة وأتمتة',
      subtitle:
        'اطلب خدمات التسويق الإلكتروني عبر أكثر من 13 منصة عالمية مع ربط API مباشر، وشحن الرصيد عبر كاش بلوس والتحويل البنكي وUSDT TRC20، وعمولة إحالة 20%.',
      getStarted: 'ابدأ الآن',
      exploreServices: 'استكشاف الخدمات',
      statUsers: 'مستخدم نشط',
      statOrders: 'طلب منفذ',
      statServices: 'خدمة متاحة',
      topTagline: 'كاش بلوس · تحويل بنكي · USDT TRC20',
      cardSubtitle: 'منصة Araboostify',
      cardNetworks: 'أكثر من 13 منصة · توجيه API تلقائي',
      cardReferral: 'عمولة إحالة 20%',
      cardTickets: 'دعم تذاكر 24/7',
      visualAlt: 'البنية التحتية الرقمية ثلاثية الأبعاد لمنصة Araboostify',
    },
    landing: {
      platformsTitle: 'أكثر من 13 منصة مدعومة',
      platformsSubtitle:
        'تفاعل حقيقي، مشاهدات، مشتركين، واشتراكات رقمية من لوحة تحكم واحدة متكاملة.',
      allPlatforms: 'جميع المنصات',
      howTitle: 'كيف تعمل منصة Araboostify',
      step1Title: '01. أنشئ حسابك',
      step1Desc:
        'سجل خلال ثوانٍ، اختر عملتك المحلية ولغتك المفضلة، وادخل إلى لوحة التحكم مباشرة.',
      step2Title: '02. اشحن رصيدك',
      step2Desc:
        'أودع بسهولة عبر كاش بلوس أو التحويل البنكي (RIB) أو عملة USDT TRC20 مع مراجعة سريعة.',
      step3Title: '03. أطلق وتابع طلباتك',
      step3Desc:
        'اختر المنصة والخدمة، أدخل الرابط والكمية، وتابع تنفيذ الطلب لحظة بلحظة.',
      servicesTitle: 'الخدمات والأسعار المباشرة',
      servicesSubtitle:
        'استعرض جميع الخدمات والأسعار المحولة لعملتك قبل تسجيل الدخول.',
      per1kShort: '/ 1000',
      featuresTitle: 'مصممة للسرعة والأمان والتحكم الكامل',
      featuresSubtitle:
        'حفظ آمن لمفاتيح المزودين في الخادم، وحماية المعاملات المالية، ومزامنة فورية للطلبات.',
      feature1Title: 'توجيه ذكي لمزودي الـ API',
      feature1Desc:
        'ربط عدة مزودي خدمات SMM مع أزرار تشغيل وإيقاف مستقلة وفحص الرصيد المباشر واسترداد تلقائي عند تعذر التنفيذ.',
      feature2Title: 'سجل مالي ذري محمي',
      feature2Desc:
        'كل عملية موافقة على الإيداع أو خصم طلب أو احتساب عمولة 20% تتم داخل معاملات آمنة في قاعدة البيانات.',
      feature3Title: 'وسائل دفع محلية ورقمية',
      feature3Desc:
        'كاش بلوس والتحويل البنكي المغربي (RIB) وUSDT TRC20 مع التحقق من الإيصال ومعرف المعاملة TXID قبل الشحن.',
      feature4Title: 'حماية الإحالة من التلاعب',
      feature4Desc:
        'فصل تام بين الرصيد المتاح وأرباح الإحالة مع منع التكرار وشرط الإيداع المؤهل بقيمة 10 دولار.',
      paymentsTitle: 'طرق شحن الرصيد المعتمدة',
      paymentsSubtitle:
        'اشحن رصيدك في Araboostify بأمان عبر وسائل الدفع المعتمدة لدينا.',
      faqTitle: 'الأسئلة الشائعة',
      contactTitle: 'التواصل والدعم الفني',
      contactSubtitle:
        'هل لديك استفسار حول الطلبات الكبيرة أو ربط الـ API أو تأكيد الإيداعات؟ فريقنا جاهز لمساعدتك.',
      supportDesk247: 'مكتب التذاكر 24/7 · مزامنة تلقائية للحالة',
      contactSentMsg:
        'تم استلام رسالتك بنجاح. لمتابعة طلباتك أو إيداعاتك بشكل فوري، يرجى تسجيل الدخول وفتح تذكرة دعم.',
      contactEmailPlaceholder: 'name@example.com',
      footerTagline: 'منصة متكاملة للتسويق عبر وسائل التواصل الاجتماعي وأتمتة الخدمات الرقمية.',
      allRights: 'جميع الحقوق محفوظة.',
    },
    auth: {
      welcomeBack: 'مرحباً بعودتك إلى Araboostify',
      signInSubtitle: 'سجل الدخول ببيانات حسابك للمتابعة.',
      emailOrUsername: 'البريد الإلكتروني أو اسم المستخدم',
      password: 'كلمة المرور',
      signInBtn: 'تسجيل الدخول',
      createAccountTitle: 'إنشاء حساب جديد في Araboostify',
      createAccountSubtitle: 'ابدأ طلب خدمات التواصل الاجتماعي بعملتك المحلية.',
      username: 'اسم المستخدم',
      email: 'البريد الإلكتروني',
      referralCodeOptional: 'رمز الإحالة (اختياري)',
      referralPlaceholder: 'مثال: ARB1A2B',
      registerBtn: 'إنشاء الحساب',
      adminBadge: 'إدارة Araboostify',
      adminPortalTitle: 'دخول الإدارة',
      adminClaimTitle: 'تهيئة حساب المدير الرئيسي',
      adminClaimSubtitle:
        'قم بتعيين حساب المدير الأول لمنصة Araboostify. يُغلق هذا الإعداد تلقائياً بعد التفعيل.',
      adminClaimBtn: 'إنشاء حساب المدير',
      adminPasscodeLabel: 'رمز دخول المدير',
      min8CharsHint: '(8 أحرف على الأقل)',
      switchToRegister: 'ليس لديك حساب؟ أنشئ حساباً الآن',
      switchToLogin: 'لديك حساب بالفعل؟ سجل الدخول',
      adminAccessLink: 'دخول لوحة الإدارة',
      continueWithGoogle: 'المتابعة عبر حساب Google (Gmail)',
      orDivider: 'أو',
      loginFailed: 'فشل تسجيل الدخول.',
      registerFailed: 'فشل إنشاء الحساب.',
      googleFailed: 'فشل تسجيل الدخول عبر Google.',
      adminSetupFailed: 'فشل إعداد حساب المدير.',
      passcodeFailed: 'فشل الدخول برمز المدير.',
    },
    dash: {
      overview: 'نظرة عامة',
      servicesOrders: 'الخدمات والطلبات',
      finance: 'المالية والأرباح',
      account: 'الحساب',
      dashboard: 'لوحة التحكم',
      newOrder: 'طلب جديد',
      addBalance: 'إضافة رصيد',
      services: 'الخدمات',
      orderHistory: 'سجل الطلبات',
      referralProgram: 'برنامج الإحالة 20%',
      supportTickets: 'تذاكر الدعم',
      profile: 'الملف الشخصي',
      settings: 'الإعدادات',
      availableBalance: 'الرصيد المتاح',
      referralEarnings: 'أرباح الإحالة',
      notifications: 'الإشعارات',
      markAllRead: 'تحديد الكل كمقروء',
      noNotifications: 'لا توجد إشعارات حالياً.',
      unread: 'غير مقروء',
      read: 'مقروء',
      totalOrders: 'إجمالي الطلبات',
      completedOrders: 'الطلبات المكتملة',
      pendingOrders: 'قيد التنفيذ',
      totalSpent: 'إجمالي الإنفاق',
      invitedFriends: 'الأصدقاء المدعوون',
      recentOrders: 'أحدث الطلبات',
      noOrdersYet: 'لم تقم بأي طلب بعد.',
      qtyShort: 'الكمية',
      selectPlatform: 'اختر المنصة',
      selectService: 'اختر الخدمة',
      targetLink: 'الرابط المطلوب أو اسم الحساب',
      targetLinkPlaceholder: 'https://...',
      quantity: 'الكمية',
      totalPrice: 'السعر الإجمالي',
      createOrder: 'إنشاء الطلب',
      orderNowBtn: 'اطلب الآن',
      ratePer1000: 'السعر / 1,000',
      noServicesInCategory: 'لا توجد خدمات في هذا التصنيف.',
      orderPlacedSuccess: 'تم إنشاء الطلب {code} بنجاح.',
      orderPlacedError: 'تعذر إنشاء الطلب.',
      minMax: 'الحد الأدنى / الأقصى',
      estimatedTime: 'الوقت المتوقع',
      providerPaused: 'المزود متوقف مؤقتاً من قبل الإدارة',
      selectPaymentMethod: 'اختر وسيلة الدفع',
      depositAmount: 'مبلغ الإيداع',
      uploadReceipt: 'رفع إيصال الدفع',
      submitDeposit: 'إرسال طلب الإيداع',
      beneficiaryName: 'اسم المستفيد',
      phoneNumber: 'رقم الهاتف',
      requestedAmount: 'المبلغ المطلوب:',
      bankAccountRib: 'رقم الحساب البنكي (RIB)',
      network: 'الشبكة',
      walletAddressTrc20: 'عنوان المحفظة (TRC20)',
      creditEquivalent: 'المقابل المضاف للرصيد:',
      txidPlaceholder: 'أدخل معرف معاملة TRON TRC20 (TXID)...',
      selectReceiptHint: 'اختر صورة الإيصال بصيغة PNG أو JPG أو WEBP',
      receiptUploadedHint: 'تم رفع الإيصال — اضغط للاستبدال',
      uploading: 'جارٍ الرفع...',
      noDepositsYet: 'لا توجد طلبات إيداع حتى الآن.',
      viewTicket: 'عرض التذكرة',
      depositIdCol: 'المعرف',
      methodCol: 'الوسيلة',
      noteTicketCol: 'ملاحظة / تذكرة',
      minDepositError: 'الحد الأدنى للإيداع يعادل 1.00 دولار أمريكي.',
      uploadReceiptError: 'يرجى رفع صورة إيصال الدفع أولاً.',
      receiptUploadFailed: 'فشل رفع صورة الإيصال.',
      depositSubmitFailed: 'فشل إرسال طلب الإيداع.',
      cashPlusSubmittedMsg:
        'تم إرسال الإيداع {code} وفتح تذكرة دعم تلقائياً. يُضاف الرصيد فور موافقة الإدارة.',
      depositSubmittedMsg: 'تم إرسال الإيداع {code} لمراجعة الإدارة.',
      copyNumber: 'نسخ رقم الهاتف',
      copyRib: 'نسخ رقم RIB',
      copyWallet: 'نسخ عنوان المحفظة',
      copyAccount: 'نسخ بيانات الحساب',
      accountDetailsLabel: 'الحساب / المحفظة / المعرف',
      copied: 'تم النسخ',
      txidLabel: 'معرف المعاملة (TXID)',
      txidCustomPlaceholder: 'أدخل مرجع التحويل أو TXID...',
      trc20Warning: 'يُقبل الإرسال عبر شبكة TRON (TRC20) حصراً. التحويلات على شبكات أخرى لن تُحتسب.',
      depositHistory: 'سجل الإيداعات',
      copyReferralLink: 'نسخ رابط الإحالة',
      referralRuleText:
        'احصل على عمولة {pct}% عندما يكمل الصديق المدعو إيداعاً موثقاً بقيمة {min} دولار أمريكي على الأقل.',
      personalReferralLink: 'رابط الإحالة الشخصي',
      friendsDeposited: 'الأصدقاء المودعون',
      commissionHistory: 'سجل العمولات',
      userCol: 'المستخدم',
      earnedCol: 'الأرباح',
      noInvitedYet: 'لا يوجد أصدقاء مدعوون بعد.',
      friendCol: 'الصديق',
      depositCol: 'الإيداع',
      commissionCol: 'العمولة',
      noCommissionsYet: 'لم تُحتسب أي عمولات بعد.',
      openNewTicket: 'فتح تذكرة جديدة',
      backToTickets: 'العودة إلى التذاكر',
      supportStaff: 'فريق الدعم',
      youLabel: 'أنت',
      replyPlaceholder: 'اكتب ردك هنا...',
      attachmentReady: 'المرفق جاهز',
      attachImage: 'إرفاق صورة',
      screenshotAttached: 'تم إرفاق لقطة الشاشة',
      attachImageOptional: 'إرفاق صورة (اختياري)',
      noTicketsYet: 'لا توجد تذاكر دعم حالياً.',
      category: 'التصنيف',
      subject: 'الموضوع',
      message: 'الرسالة',
      sendTicket: 'إرسال التذكرة',
      reply: 'إرسال الرد',
      saveChanges: 'حفظ التغييرات',
      themeLabel: 'مظهر الموقع',
      themeAuto: 'تلقائي (حسب الجهاز)',
      themeDark: 'الوضع الداكن',
      themeLight: 'الوضع الفاتح',
      languageLabel: 'لغة الواجهة',
      currencyLabel: 'عملة العرض',
      orderDetails: 'تفاصيل الطلب',
      syncStatus: 'مزامنة حالة المزود',
      allStatuses: 'جميع الحالات',
      providerOrderPrefix: 'طلب المزود #',
      startCount: 'العدد الابتدائي',
      remains: 'المتبقي',
      orderCol: 'الطلب',
      trackingNumberCol: 'رقم التتبع',
      targetLinkCol: 'الرابط / اليوزر',
      serviceCol: 'الخدمة',
      noMatchingOrders: 'لم يتم العثور على طلبات مطابقة.',
      searchOrdersPlaceholder: 'ابحث برقم التتبع، رقم الطلب، الرابط أو اليوزر...',
      orderPlacedWithTracking: 'تم إرسال الطلب {code} بنجاح. رقم التتبع: {tracking}',
      trackOrderBtn: 'تتبع الطلب',
      trackingProgress: 'نسبة التقدم في التنفيذ',
      trackingNote: 'ملاحظة التتبع',
      copyTracking: 'نسخ رقم التتبع',
      copyLink: 'نسخ الرابط / اليوزر',
      changeAvatar: 'تغيير الصورة الشخصية',
      walletHistory: 'سجل معاملات المحفظة',
      walletCol: 'المحفظة',
      descriptionCol: 'الوصف',
      balanceAfterCol: 'الرصيد بعد العملية',
      noTransactionsYet: 'لا توجد معاملات مسجلة بعد.',
      walletBalance: 'الرصيد الرئيسي',
      walletReferral: 'أرباح الإحالة',
      preferencesTitle: 'التفضيلات',
      accountSecurityTitle: 'أمان الحساب',
      profileUpdatedMsg: 'تم تحديث الملف الشخصي.',
      changePassword: 'تغيير كلمة المرور',
      currentPasswordPlaceholder: 'كلمة المرور الحالية',
      newPasswordPlaceholder: 'كلمة المرور الجديدة (6 أحرف على الأقل)',
      updatePasswordBtn: 'تحديث كلمة المرور',
      passwordUpdatedMsg: 'تم تغيير كلمة المرور بنجاح.',
    },
    admin: {
      consoleTitle: 'لوحة الإدارة',
      brandTitle: 'إدارة Araboostify',
      customerView: 'واجهة المستخدم',
      generalStats: 'الإحصائيات العامة',
      usersMgmt: 'إدارة المستخدمين',
      servicesMgmt: 'إدارة الخدمات',
      providersMgmt: 'مزودي الـ API',
      ordersMgmt: 'إدارة الطلبات',
      depositsMgmt: 'إدارة الإيداعات',
      paymentsMgmt: 'وسائل الدفع',
      referralsMgmt: 'الإحالات والعمولات',
      notificationsMgmt: 'الإشعارات والأخبار',
      ticketsMgmt: 'الدعم والتذاكر',
      transactionsMgmt: 'الأرباح والمعاملات',
      settingsMgmt: 'إعدادات الموقع',
      imagesMgmt: 'الصور والشعارات',
      activityLogs: 'سجل النشاطات',
      approve: 'موافقة',
      reject: 'رفض',
      testConnection: 'اختبار الاتصال',
      addProvider: 'إضافة مزود',
      editProvider: 'تعديل مزود الـ API',
      addService: 'إضافة خدمة',
      editService: 'تعديل الخدمة',
      publishNotification: 'نشر إشعار',
      syncAllOrders: 'مزامنة الطلبات النشطة',
      kpiTotalUsers: 'إجمالي المستخدمين',
      kpiTotalOrders: 'إجمالي الطلبات',
      kpiPendingDeposits: 'الإيداعات المعلقة',
      kpiOpenTickets: 'التذاكر المفتوحة',
      kpiApprovedDeposits: 'الإيداعات المقبولة',
      kpiOrderVolume: 'حجم الطلبات',
      kpiReferralCommissions: 'عمولات الإحالة',
      kpiProvidersServices: 'المزودون / الخدمات النشطة',
      colUser: 'المستخدم',
      colRole: 'الصلاحية',
      colBalance: 'الرصيد',
      colReferralEarn: 'أرباح الإحالة',
      adjustBalance: 'تعديل الرصيد',
      suspend: 'إيقاف الحساب',
      activate: 'تفعيل الحساب',
      adjustBalancePrompt: 'تعديل الرصيد (USD) للمستخدم #{id}:',
      apply: 'تطبيق',
      cancel: 'إلغاء',
      balanceUpdatedMsg: 'تم تحديث رصيد المستخدم وتسجيل العملية في السجل.',
      ordersSyncedMsg: 'تم فحص {checked} طلب مزود وتحديث {synced} طلبات.',
      colOrder: 'الطلب',
      colTracking: 'رقم التتبع',
      colTargetLink: 'رابط / يوزر العميل',
      colServiceProvider: 'الخدمة / المزود',
      colQtyProgress: 'الكمية / التقدم',
      colCharge: 'التكلفة',
      internalManual: 'داخلي / يدوي',
      searchOrdersPlaceholder: 'ابحث برقم التتبع، رقم الطلب، الرابط أو اليوزر، أو اسم العميل...',
      allOrdersFilter: 'الكل',
      trackOrder: 'تتبع / تعديل',
      trackingModalTitle: 'تتبع وتفاصيل الطلب',
      trackingNumberField: 'رقم التتبع',
      trackingNoteField: 'ملاحظة التتبع (تظهر للعميل)',
      trackingNotePlaceholder: 'مثال: بدأ التنفيذ وجارٍ إرسال التفاعل بشكل تدريجي...',
      saveTrackingBtn: 'حفظ التتبع والحالة',
      trackingSavedMsg: 'تم تحديث تتبع الطلب {code}.',
      noOrdersMatching: 'لا توجد طلبات مطابقة لبحثك أو التصنيف المحدد.',
      openTargetLink: 'فتح الرابط',
      syncProviderBtn: 'مزامنة المزود',
      searchUsersPlaceholder: 'ابحث باسم المستخدم (اليوزر)، البريد، المعرف #، أو كود الإحالة...',
      allUsersFilter: 'كل المستخدمين',
      noUsersMatching: 'لا يوجد مستخدمون مطابقون لبحثك.',
      searchTicketsPlaceholder: 'ابحث برقم التذكرة، يوزر العميل، الموضوع، أو رقم الطلب...',
      allTicketsFilter: 'كل التذاكر',
      noTicketsMatching: 'لا توجد تذاكر مطابقة لبحثك.',
      systemActive: 'حالة النظام',
      activeOpt: 'مفعل',
      disabledOpt: 'معطل',
      commissionPct: 'نسبة العمولة %',
      minDepositUsd: 'الحد الأدنى للإيداع (USD)',
      saveReferralRules: 'حفظ قواعد الإحالة',
      referralSavedMsg: 'تم حفظ إعدادات الإحالة.',
      colReferrer: 'المُحيل',
      colFriend: 'المُحال',
      colDeposit: 'الإيداع',
      colCommission: 'العمولة',
      colWallet: 'المحفظة',
      colDescription: 'الوصف',
      colAfter: 'الرصيد بعد',
      platformWebsiteControls: 'إعدادات المنصة والموقع',
      brandTagline: 'شعار المنصة النصي',
      supportEmail: 'بريد الدعم الفني',
      telegramSupportUrl: 'رابط دعم تيليجرام',
      whatsappSupportUrl: 'رابط دعم واتساب',
      userRegistration: 'تسجيل المستخدمين الجدد',
      regOpen: 'مفتوح',
      regPaused: 'متوقف مؤقتاً',
      saveWebsiteSettings: 'حفظ إعدادات الموقع',
      websiteSettingsSavedMsg: 'تم حفظ إعدادات الموقع بنجاح.',
      heroVisualLabel: 'صورة الواجهة الرئيسية',
      featureVisualLabel: 'صورة قسم المزايا',
      adminAvatarLabel: 'الصورة الافتراضية للمدير',
      memberAvatarLabel: 'الصورة الافتراضية للأعضاء',
      uploadReplacementImage: 'رفع صورة بديلة',
      updatedSuffix: 'تم تحديثها.',
      colActor: 'المنفذ',
      colAction: 'الإجراء',
      colDetails: 'التفاصيل',
      colTime: 'الوقت',
      providerName: 'اسم المزود',
      providerNamePlaceholder: 'مثال: Peakerr SMM',
      apiUrlLabel: 'رابط الـ API (HTTPS)',
      apiKeyLabel: 'مفتاح الـ API (محفوظ في الخادم فقط)',
      apiKeyPlaceholderNew: 'مفتاح الـ API السري',
      apiKeyPlaceholderEdit: 'اتركه كما هو للاحتفاظ بالمفتاح الحالي',
      providerUpdatedMsg: 'تم تحديث بيانات المزود.',
      providerAddedMsg: 'تمت إضافة المزود بنجاح.',
      providerSaveFailed: 'فشل حفظ بيانات المزود.',
      testingApiMsg: 'جارٍ اختبار اتصال المزود...',
      connectedBalanceMsg: 'تم الاتصال بنجاح! الرصيد: {balance} {currency}',
      connectionTestFailed: 'فشل اختبار الاتصال.',
      connectionFailed: 'تعذر الاتصال بالخادم.',
      onBadge: 'مفعل',
      offBadge: 'معطل',
      apiBalance: 'رصيد الـ API',
      requestsOkFail: 'الطلبات (نجاح / فشل)',
      logsAndOrders: 'السجلات والطلبات',
      providerLogsTitle: 'سجلات وطلبات المزود #{id}',
      colSummary: 'الملخص',
      colResult: 'النتيجة',
      noApiCallsYet: 'لا توجد طلبات API مسجلة بعد.',
      platformLabel: 'المنصة',
      categoryLabel: 'التصنيف',
      serviceNameLabel: 'اسم الخدمة',
      pricePer1kUsdLabel: 'السعر / 1000 (USD)',
      minQtyLabel: 'الحد الأدنى',
      maxQtyLabel: 'الحد الأقصى',
      estTimeLabel: 'الوقت المتوقع',
      assignedProviderLabel: 'المزود المخصص',
      externalServiceIdLabel: 'معرف الخدمة لدى المزود',
      descriptionLabel: 'الوصف',
      uploadServiceImage: 'رفع صورة للخدمة',
      imageUploaded: 'تم رفع الصورة',
      colService: 'الخدمة',
      colRate1k: 'السعر / 1000',
      colAssignedProviderSwitch: 'المزود المخصص (قابل للتغيير)',
      colDepositCode: 'الإيداع',
      colMethodTxid: 'الوسيلة / TXID',
      colReceipt: 'الإيصال',
      viewProof: 'عرض الإيصال',
      noDepositRequestsFound: 'لا توجد طلبات إيداع حالياً.',
      depositApprovedCommissionMsg:
        'تمت الموافقة على الإيداع واحتساب عمولة إحالة بقيمة ${amount}.',
      depositApprovedMsg: 'تمت الموافقة على الإيداع وإضافة الرصيد.',
      depositRejectedMsg: 'تم رفض طلب الإيداع.',
      beneficiaryNetworkLabel: 'المستفيد / الشبكة',
      accountNumberLabel: 'رقم الهاتف / RIB / عنوان المحفظة',
      savedMethodMsg: 'تم حفظ إعدادات {name}.',
      addPaymentMethod: 'إضافة طريقة دفع جديدة',
      methodNameEn: 'اسم الطريقة (إنجليزي)',
      methodNameAr: 'اسم الطريقة (عربي)',
      methodNameFr: 'اسم الطريقة (فرنسي)',
      methodKeyLabel: 'معرف الطريقة (Key)',
      methodKeyPlaceholder: 'مثال: wafacash أو binance_pay',
      networkBankLabel: 'الشبكة / البنك / النوع',
      networkBankPlaceholder: 'مثال: Binance Pay ID',
      instructionsEn: 'التعليمات (إنجليزي)',
      instructionsAr: 'التعليمات (عربي)',
      instructionsFr: 'التعليمات (فرنسي)',
      requiresTxidLabel: 'طلب معرف المعاملة TXID',
      showQrLabel: 'عرض رمز QR للحساب',
      uploadLogoLabel: 'رفع شعار (اختياري)',
      logoUploadedLabel: 'تم رفع الشعار',
      paymentMethodAddedMsg: 'تمت إضافة طريقة الدفع {name} بنجاح.',
      paymentMethodDeletedMsg: 'تم حذف طريقة الدفع.',
      paymentMethodSaveFailed: 'تعذر حفظ طريقة الدفع.',
      audienceLabel: 'الجمهور المستهدف',
      allUsersBroadcast: 'جميع المستخدمين (إشعار عام)',
      typeLabel: 'النوع',
      titleLabel: 'العنوان',
      contentLabel: 'المحتوى',
      attachImageOptional: 'إرفاق صورة (اختياري)',
      imageAttached: 'تم إرفاق الصورة',
      allUsersTag: 'جميع المستخدمين',
      toUserPrefix: 'إلى:',
      ticketConversationTitle: 'محادثة التذكرة #{id}',
      closeTicket: 'إغلاق التذكرة',
      reopenTicket: 'إعادة الفتح',
      writeAdminReplyPlaceholder: 'اكتب رد الإدارة...',
      selectTicketHint: 'اختر تذكرة دعم لعرض المحادثة والرد عليها.',
    },
    common: {
      status: 'الحالة',
      amount: 'المبلغ',
      date: 'التاريخ',
      actions: 'إجراءات',
      loading: 'جارٍ التحميل...',
      search: 'بحث...',
      close: 'إغلاق',
      save: 'حفظ',
      delete: 'حذف',
      edit: 'تعديل',
      per1000: 'لكل 1,000',
      open: 'مفتوحة',
      closed: 'مغلقة',
      pending: 'قيد الانتظار',
      approved: 'مقبول',
      rejected: 'مرفوض',
      completed: 'مكتمل',
      processing: 'قيد المعالجة',
      inProgress: 'قيد التنفيذ',
      partial: 'مكتمل جزئياً',
      answered: 'تم الرد',
      credited: 'مُضاف للرصيد',
      active: 'نشط',
      connected: 'متصل',
      suspended: 'موقوف',
      error: 'خطأ',
      untested: 'غير مختبر',
      cancelled: 'ملغي',
      failed: 'فشل',
    },
  },
};

export function translateNotification(
  title: string,
  content: string,
  lang: LangCode
): { title: string; content: string } {
  if (lang === 'en') return { title, content };
  if (title === 'Welcome to Araboostify') {
    if (lang === 'ar') {
      return {
        title: 'مرحباً بك في منصة Araboostify',
        content:
          'جميع خدمات التسويق الإلكتروني الفورية بعملتك المحلية متاحة الآن، مع شحن الرصيد عبر كاش بلوس والتحويل البنكي وUSDT TRC20 وبرنامج عمولة الإحالة بنسبة 20%.',
      };
    }
    return {
      title: 'Bienvenue sur Araboostify',
      content:
        'Nos services SMM multi-devises, dépôts Cash Plus, Virement Bancaire, USDT TRC20 et notre programme de parrainage à 20% sont désormais actifs.',
    };
  }
  return { title, content };
}

export function translateTransactionDescription(
  description: string,
  lang: LangCode
): string {
  if (!description || lang === 'en') return description;
  if (lang === 'ar') {
    if (description.startsWith('Order ') && description.includes('(')) {
      return description.replace(/^Order\s+/, 'طلب ');
    }
    if (description.startsWith('Deposit ') && description.endsWith(' approved')) {
      return description
        .replace(/^Deposit\s+/, 'تم قبول الإيداع ')
        .replace(/\s+approved$/, '');
    }
    if (description.startsWith('Admin cancelled order ')) {
      return description.replace(/^Admin cancelled order\s+/, 'ألغت الإدارة الطلب ');
    }
    if (description === 'Admin manual adjustment') {
      return 'تعديل يدوي من الإدارة';
    }
    if (description.includes('Referral commission')) {
      return description
        .replace(/Referral commission from /i, 'عمولة إحالة من ')
        .replace(/deposit/i, 'إيداع');
    }
    if (description.includes('refund') || description.includes('Refund')) {
      return description
        .replace(/Automatic refund for failed provider order /i, 'استرداد تلقائي لطلب مزود متعذر ')
        .replace(/Refund/i, 'استرداد');
    }
  }
  if (lang === 'fr') {
    if (description.startsWith('Order ') && description.includes('(')) {
      return description.replace(/^Order\s+/, 'Commande ');
    }
    if (description.startsWith('Deposit ') && description.endsWith(' approved')) {
      return description
        .replace(/^Deposit\s+/, 'Dépôt ')
        .replace(/\s+approved$/, ' approuvé');
    }
    if (description.startsWith('Admin cancelled order ')) {
      return description.replace(/^Admin cancelled order\s+/, 'Commande annulée par admin ');
    }
    if (description === 'Admin manual adjustment') {
      return 'Ajustement manuel par administrateur';
    }
    if (description.includes('Referral commission')) {
      return description
        .replace(/Referral commission from /i, 'Commission de parrainage sur ')
        .replace(/deposit/i, 'dépôt');
    }
    if (description.includes('refund') || description.includes('Refund')) {
      return description
        .replace(/Automatic refund for failed provider order /i, 'Remboursement automatique commande échouée ')
        .replace(/Refund/i, 'Remboursement');
    }
  }
  return description;
}

export function translateServerError(message: string, lang: LangCode): string {
  if (!message || lang === 'en') return message;
  const exactMap: Record<string, { ar: string; fr: string }> = {
    'Invalid credentials.': {
      ar: 'بيانات تسجيل الدخول غير صحيحة.',
      fr: 'Identifiants invalides.',
    },
    'Account is suspended.': {
      ar: 'هذا الحساب موقوف حالياً.',
      fr: 'Ce compte est suspendu.',
    },
    'Username or email already exists.': {
      ar: 'اسم المستخدم أو البريد الإلكتروني مستخدم بالفعل.',
      fr: 'Nom d’utilisateur ou e-mail déjà utilisé.',
    },
    'Authentication required.': {
      ar: 'يرجى تسجيل الدخول أولاً.',
      fr: 'Authentification requise.',
    },
    'Insufficient balance.': {
      ar: 'الرصيد المتاح غير كافٍ لإتمام هذا الطلب.',
      fr: 'Solde insuffisant pour passer cette commande.',
    },
    'Registration is currently paused.': {
      ar: 'التسجيل متوقف مؤقتاً من قبل الإدارة.',
      fr: 'Les inscriptions sont temporairement suspendues.',
    },
    'Password must be at least 6 characters.': {
      ar: 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.',
      fr: 'Le mot de passe doit contenir au moins 6 caractères.',
    },
    'Admin password must be at least 8 characters.': {
      ar: 'يجب أن تتكون كلمة مرور المدير من 8 أحرف على الأقل.',
      fr: 'Le mot de passe administrateur doit contenir au moins 8 caractères.',
    },
    'Invalid administrator passcode.': {
      ar: 'رمز دخول المدير غير صحيح.',
      fr: 'Code administrateur invalide.',
    },
    'Please provide a valid target link or username.': {
      ar: 'يرجى إدخال رابط صالح أو اسم حساب صحيح.',
      fr: 'Veuillez fournir un lien cible ou un nom d’utilisateur valide.',
    },
    'Payment method name is required.': {
      ar: 'اسم طريقة الدفع مطلوب.',
      fr: 'Le nom de la méthode de paiement est requis.',
    },
    'Account number, phone, RIB, or wallet is required.': {
      ar: 'رقم الحساب أو الهاتف أو RIB أو عنوان المحفظة مطلوب.',
      fr: 'Le numéro de compte, téléphone, RIB ou portefeuille est requis.',
    },
    'Invalid payment method identifier.': {
      ar: 'معرف طريقة الدفع غير صالح.',
      fr: 'Identifiant de méthode de paiement invalide.',
    },
    'A payment method with this identifier already exists.': {
      ar: 'توجد طريقة دفع بهذا المعرف مسبقاً.',
      fr: 'Une méthode de paiement avec cet identifiant existe déjà.',
    },
    'A valid transaction reference / TXID is required for this payment method.': {
      ar: 'يرجى إدخال مرجع معاملة / TXID صالح لطريقة الدفع هذه.',
      fr: 'Une référence de transaction / TXID valide est requise pour cette méthode.',
    },
  };
  const found = exactMap[message];
  if (found) return found[lang];
  return message;
}
