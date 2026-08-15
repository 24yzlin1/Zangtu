<script lang="ts">
  import { onMount } from "svelte";
  import { fetchJson } from "@/interface/utility"; // 请根据实际路径调整

  // ---------- 状态 ----------
  type View = "login" | "register" | "profile";
  let view: View = "login";

  let loginUsername = "";
  let loginPassword = "";
  let regUsername = "";
  let regPassword = "";
  let regConfirm = "";

  let user: {
    id: string;
    userName: string;
    metadata: { createdAt: string; lastLoginAt: string };
    profile: { nickname?: string; avatar?: string; bio?: string };
  } | null = null;

  let editNickname = "";
  let editAvatar = "";
  let editBio = "";

  let loading = false;
  let errorMsg = "";

  // ---------- 工具函数 ----------
  function getToken(): string | null {
    return localStorage.getItem("auth_token");
  }

  function setToken(token: string) {
    localStorage.setItem("auth_token", token);
  }

  function clearToken() {
    localStorage.removeItem("auth_token");
  }

  function authHeaders(): Record<string, string> {
    const token = getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  function showError(msg: string) {
    errorMsg = msg;
    setTimeout(() => (errorMsg = ""), 5000);
  }

  // ---------- 加载用户 ----------
  async function loadUser() {
    const token = getToken();
    if (!token) {
      view = "login";
      return;
    }
    loading = true;
    const result = await fetchJson("/authorize/me", {
      method: "GET",
      exteaHeaders: authHeaders(),
    });
    loading = false;
    if (!result.isSucceed) {
      showError("加载用户信息失败：" + result.error);
      clearToken();
      view = "login";
      return;
    }
    const payload = result.payload;
    if (payload.code !== 200) {
      showError("加载用户信息失败：" + payload.message);
      clearToken();
      view = "login";
      return;
    }
    user = payload.payload.user;
    editNickname = user.profile.nickname || "";
    editAvatar = user.profile.avatar || "";
    editBio = user.profile.bio || "";
    view = "profile";
  }

  // ---------- 登录 ----------
  async function handleLogin() {
    if (!loginUsername || !loginPassword) {
      showError("请输入用户名和密码");
      return;
    }
    loading = true;
    const result = await fetchJson("/authorize/login", {
      method: "POST",
      body: { userName: loginUsername, password: loginPassword },
    });
    loading = false;
    if (!result.isSucceed) {
      showError("登录失败：" + result.error);
      return;
    }
    const payload = result.payload;
    if (payload.code !== 200) {
      showError("登录失败：" + payload.message);
      return;
    }
    const token = payload.payload.token;
    setToken(token);
    await loadUser();
  }

  // ---------- 注册 ----------
  async function handleRegister() {
    if (!regUsername || !regPassword) {
      showError("请填写用户名和密码");
      return;
    }
    if (regPassword.length < 6) {
      showError("密码长度至少6位");
      return;
    }
    if (regPassword !== regConfirm) {
      showError("两次密码输入不一致");
      return;
    }
    loading = true;
    const result = await fetchJson("/authorize/register", {
      method: "POST",
      body: { userName: regUsername, password: regPassword },
    });
    loading = false;
    if (!result.isSucceed) {
      showError("注册失败：" + result.error);
      return;
    }
    const payload = result.payload;
    if (payload.code !== 200) {
      showError("注册失败：" + payload.message);
      return;
    }
    const token = payload.payload.token;
    setToken(token);
    await loadUser();
  }

  // ---------- 处理头像上传 ----------
  function handleFileUpload(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    // 可选：限制文件大小（例如 2MB）
    if (file.size > 2 * 1024 * 1024) {
      showError("图片大小不能超过 2MB");
      input.value = ""; // 清空 input
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      editAvatar = e.target?.result as string;
      // 清空 input 以便重复选择同一文件
      input.value = "";
    };
    reader.onerror = () => {
      showError("读取图片失败，请重试");
      input.value = "";
    };
    reader.readAsDataURL(file);
  }

  // ---------- 更新 Profile ----------
  async function handleUpdateProfile() {
    if (!user) return;
    loading = true;
    const result = await fetchJson("/authorize/profile", {
      method: "PUT",
      body: {
        nickname: editNickname,
        avatar: editAvatar,
        bio: editBio,
      },
      exteaHeaders: authHeaders(),
    });
    loading = false;
    if (!result.isSucceed) {
      showError("更新资料失败：" + result.error);
      return;
    }
    const payload = result.payload;
    if (payload.code !== 200) {
      showError("更新资料失败：" + payload.message);
      return;
    }
    // 刷新用户信息
    await loadUser();
    showError("");
    // 显示成功提示
    const successMsg = document.createElement("div");
    successMsg.className = "text-green-600 text-sm mt-2";
    successMsg.textContent = "✅ 资料更新成功";
    document.getElementById("profile-form")?.appendChild(successMsg);
    setTimeout(() => successMsg.remove(), 3000);
  }

  // ---------- 登出 ----------
  function logout() {
    clearToken();
    user = null;
    view = "login";
    loginUsername = "";
    loginPassword = "";
    regUsername = "";
    regPassword = "";
    regConfirm = "";
    errorMsg = "";
  }

  // ---------- 生命周期 ----------
  onMount(() => {
    const token = getToken();
    if (token) {
      loadUser();
    } else {
      view = "login";
    }
  });

  function formatDate(iso: string): string {
    return new Date(iso).toLocaleString();
  }
</script>

<!-- ==================== 模板 ==================== -->
<div class="min-h-screen bg-gray-100 flex items-center justify-center p-4">
  <div class="w-full max-w-md bg-white rounded-xl shadow-lg p-6 transition-all">
    {#if errorMsg}
      <div
        class="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded mb-4 text-sm"
      >
        {errorMsg}
      </div>
    {/if}

    <!-- 登录 -->
    {#if view === "login"}
      <h2 class="text-2xl font-bold text-center mb-6">登录</h2>
      <form on:submit|preventDefault={handleLogin}>
        <div class="mb-4">
          <label
            class="block text-gray-700 text-sm font-bold mb-2"
            for="login-username"
          >
            用户名
          </label>
          <input
            id="login-username"
            type="text"
            bind:value={loginUsername}
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="请输入用户名"
            required
          />
        </div>
        <div class="mb-6">
          <label
            class="block text-gray-700 text-sm font-bold mb-2"
            for="login-password"
          >
            密码
          </label>
          <input
            id="login-password"
            type="password"
            bind:value={loginPassword}
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="请输入密码"
            required
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          class="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-md transition disabled:opacity-50"
        >
          {loading ? "登录中..." : "登录"}
        </button>
      </form>
      <p class="mt-4 text-center text-sm text-gray-600">
        还没有账号？
        <button
          type="button"
          on:click={() => {
            view = "register";
            errorMsg = "";
          }}
          class="text-blue-500 hover:underline"
        >
          立即注册
        </button>
      </p>

      <!-- 注册 -->
    {:else if view === "register"}
      <h2 class="text-2xl font-bold text-center mb-6">注册</h2>
      <form on:submit|preventDefault={handleRegister}>
        <div class="mb-4">
          <label
            class="block text-gray-700 text-sm font-bold mb-2"
            for="reg-username"
          >
            用户名
          </label>
          <input
            id="reg-username"
            type="text"
            bind:value={regUsername}
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="请输入用户名"
            required
          />
        </div>
        <div class="mb-4">
          <label
            class="block text-gray-700 text-sm font-bold mb-2"
            for="reg-password"
          >
            密码（至少6位）
          </label>
          <input
            id="reg-password"
            type="password"
            bind:value={regPassword}
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="请输入密码"
            required
          />
        </div>
        <div class="mb-6">
          <label
            class="block text-gray-700 text-sm font-bold mb-2"
            for="reg-confirm"
          >
            确认密码
          </label>
          <input
            id="reg-confirm"
            type="password"
            bind:value={regConfirm}
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="再次输入密码"
            required
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          class="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-md transition disabled:opacity-50"
        >
          {loading ? "注册中..." : "注册"}
        </button>
      </form>
      <p class="mt-4 text-center text-sm text-gray-600">
        已有账号？
        <button
          type="button"
          on:click={() => {
            view = "login";
            errorMsg = "";
          }}
          class="text-blue-500 hover:underline"
        >
          去登录
        </button>
      </p>

      <!-- 个人资料 -->
    {:else if view === "profile" && user}
      <div class="flex justify-between items-center mb-4">
        <h2 class="text-2xl font-bold">个人资料</h2>
        <button
          type="button"
          on:click={logout}
          class="text-sm text-red-500 hover:text-red-700"
        >
          退出登录
        </button>
      </div>

      <!-- 用户信息卡片 -->
      <div class="bg-gray-50 rounded-lg p-4 mb-6 text-sm">
        <div class="flex items-center gap-2 mb-1">
          <span class="font-semibold">用户名：</span>
          <span>{user.userName}</span>
        </div>
        <div class="flex items-center gap-2 mb-1">
          <span class="font-semibold">注册时间：</span>
          <span>{formatDate(user.metadata.createdAt)}</span>
        </div>
        <div class="flex items-center gap-2">
          <span class="font-semibold">最后登录：</span>
          <span>{formatDate(user.metadata.lastLoginAt)}</span>
        </div>
      </div>

      <!-- 编辑 Profile -->
      <form id="profile-form" on:submit|preventDefault={handleUpdateProfile}>
        <div class="mb-4">
          <label
            class="block text-gray-700 text-sm font-bold mb-2"
            for="edit-nickname"
          >
            昵称
          </label>
          <input
            id="edit-nickname"
            type="text"
            bind:value={editNickname}
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="请输入昵称"
          />
        </div>

        <!-- 头像上传（文件选择器） -->
        <div class="mb-4">
          <label class="block text-gray-700 text-sm font-bold mb-2">
            头像
          </label>
          <input
            type="file"
            accept="image/*"
            on:change={handleFileUpload}
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
          {#if editAvatar}
            <div class="mt-2 flex justify-center">
              <img
                src={editAvatar}
                alt="头像预览"
                class="w-16 h-16 rounded-full object-cover border"
              />
            </div>
          {/if}
        </div>

        <div class="mb-6">
          <label
            class="block text-gray-700 text-sm font-bold mb-2"
            for="edit-bio"
          >
            个人简介
          </label>
          <textarea
            id="edit-bio"
            bind:value={editBio}
            rows="3"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            placeholder="介绍一下自己..."
          ></textarea>
        </div>

        <button
          type="submit"
          disabled={loading}
          class="w-full bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-2 px-4 rounded-md transition disabled:opacity-50"
        >
          {loading ? "保存中..." : "更新资料"}
        </button>
      </form>
    {/if}
  </div>
</div>
