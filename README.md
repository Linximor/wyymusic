# 项目介绍

## 仿网易云音乐播放器项目，使用Vue3+Vite+ElementPlus实现。

> Vite是一个快速、轻量级的前端构建工具，用于开发、构建、部署、运行Vue3项目。
> ElementPlus是一个基于Vue3的UI组件库，提供了丰富的组件和样式，用于快速构建Web应用。
> ElementPlus使用需要先安装依赖模块,然后在项目中引入ElementPlus的组件库。最后在项目中使用ElementPlus的组件。
>npm install element-plus // 安装ElementPlus依赖模块
>import ElementPlus from 'element-plus' // 在项目的main.js文件中引入ElementPlus组件库
import 'element-plus/dist/index.css' // 在项目的main.js文件中引入ElementPlus组件库的样式文件
## 项目结构

```javascript
.vscode // 项目vscode相关文件目录,和开发无关
node_modules // 项目依赖模块目录,每次npm install安装的东西都会被放在这里,和开发无关
public // 项目静态资源目录,一般用不到
src // 项目源代码目录,开发全在此处
  - assets // 项目静态资源目录,存放图片、字体、视频等静态资源文件
  - components // 项目组件目录,存放项目自定义的组件文件
  - router // 项目路由目录,存放项目路由配置文件, 路由就是在浏览器地址栏输入不同的路径名称, 项目会根据路径展示不同的组件文件
  - stores // 项目状态管理目录,存放项目状态管理文件
  - views // 项目视图目录,存放项目视图文件，既项目页面组件
  - App.vue // 项目的根组件，项目显示的是这个组件的内容
  - main.js // 项目入口文件,作用是初始化项目,配置项目环境,引入项目依赖模块等
  > 组件就是一个.vue文件, 包含了模板（html）、脚本（js）、样式（css）3部分
.gitignore // 项目git忽略文件,git仓库上传时忽略文件在此配置,和开发无关
index.html // 项目入口文件,也是唯一的html文件,所以Vue项目也叫单页面应用,和开发无关
package.json // 项目依赖模块配置文件,node_modules目录下的内容都是由该文件配置 安装的,项目删掉node_modules目录,重新npm install即可,和开发无关
README.md // 项目介绍文件,和开发无关
vite.config.js // 项目vite配置文件,和开发无关,用于配置vite的构建选项,一般开发用不上，vue项目默认配置即可
```

## 项目启动命令
```javascript
npm run dev
```

## 项目依赖下载命令
```javascript
npm install //下载全部依赖
npm install xxx //下载指定依赖
```
