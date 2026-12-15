---
title: "Hot 100 算法题解：全 100 题专题整理"
description: "按专题整理力扣 Hot 100 全部 100 道题，覆盖哈希、双指针、链表、树图、回溯、二分、栈堆、贪心与动态规划，附 C++ 与 Python 实现。"
pubDate: 2026-11-05
updatedDate: 2026-12-16
tags:
  - "算法"
  - "C++"
  - "Python"
category: knowledge
cover: /covers/research/algorithm.webp
---

本文按专题分类整理 Hot 100 的全部 100 道题，覆盖哈希、双指针、滑动窗口、子串、数组、矩阵、链表、二叉树、图论、回溯、二分查找、栈、堆、贪心、动态规划与技巧。每题列出题目要求、示例、解题思路，以及 C++ 与 Python 实现，并说明代码中值得留意的语言特性与易混点。代码按 LeetCode 提交接口编写；部分 C++ 使用 C++20，独立运行时需按代码补充标准库头文件或 Python 导入。配套语法与模板速查见 [C++ 刷 Hot100 速拾手册](/blog/cpp-hot100-quickstart/) 与 [Python 刷 Hot100 速拾手册](/blog/python-hot100-quickstart/)。

## 两数之和

**题目描述：** 给定整数数组 `nums` 和整数 `target`，请返回两个不同元素的下标，使它们对应的数之和等于 `target`。题目保证恰有一组解；同一位置不能使用两次，两个下标的返回顺序不限。

**示例：** `nums = [2, 7, 11, 15]`，`target = 9`，输出 `[0, 1]`。

**解题思路：**
1. 从左到右扫描数组，用哈希表记录已经看过的数值及其下标。
2. 对当前值 `x`，先查找 `target - x`；找到就返回补数下标和当前下标。
3. 若未找到，再把当前值及下标放入表中。先查后存可避免重复使用当前元素。

### C++ 代码
```cpp
class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        unordered_map<int,int> um;
        for(int i=0;i<nums.size();++i){
            if(um.contains(target-nums[i])){
                return {um[target-nums[i]], i};
            }
            um[nums[i]] = i;
        }
        return {};
    }
};
```
**C++ 知识点：**
- `unordered_map::contains` 从 C++20 起可用；它只检查键是否存在，不会像 `um[key]` 那样在缺少键时插入默认值。
- 下标 `0` 是有效结果，判断键是否存在不能依赖映射值的真假。

### Python 代码
```python
class Solution:
    def twoSum(self, nums: list[int], target: int) -> list[int]:
        hashtable = {}
        for i,num in enumerate(nums):
            if target-num in hashtable:
                return [i, hashtable[target-num]]
            hashtable[num] = i
        return []
        
```
**Python 知识点：**
- `enumerate(nums)` 同时产生下标和值，适合需要返回下标的遍历。
- `target - num in hashtable` 检查键是否存在；不要用 `hashtable.get(...)` 的真假判断，因为对应下标可能是 `0`。

## 字母异位词分组

**题目描述：** 给定只含小写英文字母的字符串数组 `strs`，请把由相同字母、且每个字母出现次数也相同的字符串归为一组。返回的组与组内元素顺序不限。

**示例：** `strs = ["eat", "tea", "tan", "ate", "nat", "bat"]`，输出可为 `[["eat", "tea", "ate"], ["tan", "nat"], ["bat"]]`。

**解题思路：**
1. 为每个字符串构造能唯一表示其字母组成的签名：可以排序字符，也可以统计 26 个字母的频次。
2. 用签名作为哈希表键，把原字符串追加到对应分组。
3. 收集哈希表中的所有分组作为结果；签名相同当且仅当两个字符串互为字母异位词。

### C++ 代码
```cpp
class Solution {
public:
    string countAna(const string& s){
        int ana[26] = {0};
        string ans;
        for(char a: s){
            ana[a-'a']++;
        }
        for(int i=0;i<26;++i){
            ans += 'a'+i;
            ans += to_string(ana[i]);
        }
        return ans;
    }

    vector<vector<string>> groupAnagrams(vector<string>& strs) {
        unordered_map<string, vector<string>> um;
        vector<vector<string>> res;
        for(const string& s:strs){
            string s_ana = countAna(s);
            um[s_ana].push_back(s);
        }
        res.reserve(um.size());
        for(auto& [k,v]:um) res.push_back(std::move(v));
        return res;
    }
};
```
**C++ 知识点：**
- 频次数组 `ana[26]` 用 `s[i] - 'a'` 将小写字母映射到下标；这种写法依赖输入字符限定为 `a` 到 `z`。
- `auto& [k, v]` 是 C++17 结构化绑定；`std::move(v)` 将分组向量转移到结果中，避免复制元素。被移动的 `v` 仍可析构或重新赋值，但不能依赖其原内容。

### Python 代码
```python
class Solution:
    def groupAnagrams(self, strs: list[str]) -> list[list[str]]:
        hashtable = {}
        for s in strs:
            str_sort = str(sorted(s))
            if str_sort in hashtable:
                hashtable[str_sort].append(s)
            else:
                hashtable[str_sort] = [s]
        return [l for l in hashtable.values()]
```
**Python 知识点：**
- `sorted(s)` 返回列表，列表不可作为字典键；代码用 `str(sorted(s))` 生成可哈希签名，也可用 `tuple(sorted(s))` 表达得更直接。
- 字典的 `values()` 可直接遍历所有分组；这里的列表是可变对象，追加时会原地修改该分组。

## 最长连续序列

**题目描述：** 给定未排序整数数组 `nums`，返回数组中最长连续整数序列的长度。序列中的整数在原数组里不必相邻，重复值只算一次；要求平均时间复杂度为 O(n)。

**示例：** `nums = [100, 4, 200, 1, 3, 2]`，输出 `4`，最长序列为 `[1, 2, 3, 4]`。

**解题思路：**
1. 把所有元素放入哈希集合，去掉重复值并支持平均 O(1) 的成员查询。
2. 只从没有前驱 `x - 1` 的数开始扩展；若前驱存在，当前数属于更早开始的序列。
3. 不断查找后继并统计长度，更新最大值；空集合的答案为 `0`。

### C++ 代码
```cpp
class Solution {
public:
    int longestConsecutive(vector<int>& nums) {
        unordered_set<int> nums_set(nums.begin(),nums.end());
        int ans = 0;
        for(int num:nums_set){
            if(nums_set.contains(num-1)){
                continue;
            }
            int temp_max = 1;
            while(nums_set.contains(num+1)){
                temp_max++;
                num++;
            }
            ans = (ans<temp_max)?temp_max:ans;
        }
        return ans;
    }
};
```
**C++ 知识点：**
- `unordered_set<int> nums_set(nums.begin(), nums.end())` 用迭代器范围一次构造集合。
- `contains` 是 C++20 的成员查询；`for (int num : nums_set)` 拿到元素副本，因此循环中递增 `num` 不会改动集合。

### Python 代码
```python
class Solution:
    def longestConsecutive(self, nums: list[int]) -> int:
        nums_set = set(nums)
        ans = 0
        for num in nums_set:
            if num-1 not in nums_set:
                temp_ans = 1
                while(num+1 in nums_set):
                    temp_ans += 1
                    num += 1
                ans = max(ans, temp_ans)
        return ans
```
**Python 知识点：**
- `set(nums)` 自动去重，且 `x in nums_set` 平均为 O(1)。
- 循环中的 `num += 1` 只重新绑定局部整数变量，不会改变集合；Python 整数也不会发生定长整数溢出。

## 移动零

**题目描述：** 给定整数数组 `nums`，请将所有 `0` 移到数组末尾，并保持非零元素原来的相对顺序。必须直接修改输入数组，不能另建数组保存结果。

**示例：** `nums = [0, 1, 0, 3, 12]`，原地修改为 `[1, 3, 12, 0, 0]`。

**解题思路：**
1. 用 `r` 从左到右扫描，用 `l` 指向下一个应放置非零值的位置。
2. 遇到非零值时，将它与 `l` 位置交换，然后将 `l` 右移；遇到零时只移动扫描指针。
3. 扫描结束后，前半部分是原顺序的非零元素，剩余位置自然为零。

### C++ 代码
```cpp
class Solution {
public:
    void moveZeroes(vector<int>& nums) {
        int l = -1;
        int temp;
        for(int r=0;r<nums.size();++r){
            if(nums[r]==0)continue;
            else{
                l++;
                temp = nums[r];
                nums[r] = nums[l];
                nums[l] = temp;
            }
        }
    }
};
```
**C++ 知识点：**
- 参数 `vector<int>& nums` 是非 const 引用，函数对它的交换会直接修改调用者的数组。
- 当前位置与自身交换是合法的，因此无需额外判断 `l == r`。

### Python 代码
```python
class Solution:
    def moveZeroes(self, nums: list[int]) -> None:
        """
        Do not return anything, modify nums in-place instead.
        """
        l = -1
        for r in range(len(nums)):
            if nums[r]==0:
                continue
            else:
                l += 1
                nums[r], nums[l] = nums[l], nums[r]
```
**Python 知识点：**
- `nums[r], nums[l] = nums[l], nums[r]` 先求出右侧两个旧值，再同时完成赋值，不需要临时变量。
- 返回类型 `None` 对应题目要求原地修改；答案留在传入的列表中。

## 盛最多水的容器

**题目描述：** 给定非负整数数组 `height`，`height[i]` 表示横坐标 `i` 处竖线的高度。任选两条不同竖线，与横轴围成容器；容器不能倾斜，返回它能盛的最大水量。

**示例：** `height = [1, 8, 6, 2, 5, 4, 8, 3, 7]`，输出 `49`。

**解题思路：**
1. 用左右指针从数组两端开始，当前容积是两指针间距乘较短的线高。
2. 更新最大容积后，移动较短的一侧；移动较高一侧不会提高当前受限高度，只会缩短宽度。
3. 直到左右指针相遇，返回记录的最大值。

### C++ 代码
```cpp
class Solution {
public:
    int minHeight(int a, int b){
        return (a+b-abs(a-b)) / 2;
    }
    int maxArea(vector<int>& height) {
        int l = 0;
        int r = height.size() - 1;
        int max = 0;
        int area = 0;
        while(l<r){
            if(height[l]<=height[r]){
                area = height[l]*(r-l);
                l++;
            }
            else{
                area = height[r]*(r-l);
                r--;
            }
            max = (max<area)? area:max;
        }
        return max;
    }
};
```
**C++ 知识点：**
- 局部变量名 `max` 会遮蔽同名的标准库函数 `std::max`；当前函数没有调用它，实际代码中用 `best` 之类名称更不易混淆。
- 成员函数 `minHeight` 使用绝对值公式计算较小值，但主函数直接比较两端高度，并没有调用它。

### Python 代码
```python
class Solution:
    def maxArea(self, height: list[int]) -> int:
        l, r = 0, len(height)-1
        max_, area = 0, 0
        while(l<r):
            if height[l]<=height[r]:
                area = height[l]*(r-l)
                l += 1
            else:
                area = height[r]*(r-l)
                r -= 1
            max_ = max(max_, area)
        return max_
```
**Python 知识点：**
- `max_` 用于保存最大面积，避免遮蔽内置函数 `max()`。
- `l, r = 0, len(height) - 1` 是多个目标同时赋值，右侧表达式先求值。

## 三数之和

**题目描述：** 给定整数数组 `nums`，请找出所有三个不同下标对应元素之和为 `0` 的三元组。结果中不能有数值相同的重复三元组，三元组及结果的排列顺序不限。

**示例：** `nums = [-1, 0, 1, 2, -1, -4]`，输出 `[[-1, -1, 2], [-1, 0, 1]]`。

**解题思路：**
1. 先将数组排序，固定第一个数 `nums[i]`，再用左右指针在其右侧寻找和为 `-nums[i]` 的两数。
2. 两数和偏小时左指针右移，偏大时右指针左移；相等时记录三元组并移动两端。
3. 固定数和命中后的左右值都要跳过重复项，避免重复结果；排序后也可用边界条件提前结束或跳过不可能的起点。

### C++ 代码
```cpp
class Solution {
public:
    vector<vector<int>> threeSum(vector<int>& nums) {
        vector<vector<int>> ans;
        sort(nums.begin(),nums.end());
        int n = nums.size();
        for(int i=0; i<n-2;++i){
            int x = nums[i];
            if(x>0) break;
            if(x+nums[i+1]+nums[i+2]>0) break;
            if(x+nums[n-1]+nums[n-2]<0) continue;
            if(i>0 && x==nums[i-1]){
                continue;
            }
            
            int l = i+1;
            int r = n-1;
            while(l<r){
                if(nums[l]+nums[r]<-x){
                    l++;
                    while(l<r && nums[l]==nums[l-1]){
                        l++;
                    }
                }else if(nums[l]+nums[r]>-x){
                    r--;
                    while(l<r && nums[r]==nums[r+1]){
                        r--;
                    }
                }else{
                    ans.push_back({nums[i],nums[l],nums[r]});
                    l++;r--;
                    while(l<r && nums[l]==nums[l-1]){
                        l++;
                    }
                    while(l<r && nums[r]==nums[r+1]){
                        r--;
                    }
                }
            }
            
        }
        return ans;
    }
};
```
**C++ 知识点：**
- `sort(nums.begin(), nums.end())` 会原地改变传入的 `vector`；若调用方需要保留原顺序，应先复制。
- 跳过重复值时要先保证指针仍在范围内，再读取相邻元素，避免越界。

### Python 代码
```python
class Solution:
    def threeSum(self, nums: list[int]) -> list[list[int]]:
        nums.sort()
        ans = []
        n = len(nums)
        for i in range(n-2):
            if nums[i]>0: break
            if nums[i]+nums[i+1]+nums[i+2]>0: break
            if nums[i]+nums[n-1]+nums[n-2]<0: continue
            if i>0 and nums[i]==nums[i-1]:
                continue
            l, r = i+1, n-1
            while(l<r):
                if nums[l]+nums[r]<-nums[i]:
                    l += 1
                    while(nums[l]==nums[l-1] and l<r):
                        l += 1
                elif nums[l]+nums[r]>-nums[i]:
                    r -= 1
                    while(nums[r]==nums[r+1] and r>l):
                        r -= 1
                else:
                    ans.append([nums[i], nums[l], nums[r]])
                    l += 1
                    r -= 1
                    while(nums[l]==nums[l-1] and l<r):
                        l += 1
                    while(nums[r]==nums[r+1] and r>l):
                        r -= 1
        return ans
```
**Python 知识点：**
- `nums.sort()` 原地排序并返回 `None`；它与 `sorted(nums)`（返回新列表）不同。
- 短路表达式中的边界判断应放在数组访问之前，保证越界时后半部分不再求值。

## 接雨水

**题目描述：** 给定非负整数数组 `height`，每根柱子宽度均为 `1`。相邻柱子之间可能积水，请返回下雨后所有位置能接住的水量总和。

**示例：** `height = [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]`，输出 `6`。

**解题思路：**
1. 积水高度由左侧最高柱、右侧最高柱和当前位置柱高共同决定。
2. 用左右指针和两侧已知最高值处理数组；当前端较低时，该端可接的水量已由其最高值确定。
3. 逐格累计最高值与当前高度之差，直到两指针交错。

### C++ 代码
```cpp
class Solution {
public:
    int trap(vector<int>& height) {
        int n = height.size();
        int l=0, r=n-1;
        int l_m=0, r_m=0;
        int ans = 0;
        while(l<=r){
            if(height[l]<=height[r]){
                l_m = (l_m<height[l])?height[l]:l_m;
                ans += l_m - height[l];
                l++;
            }else{
                r_m = (r_m<height[r])?height[r]:r_m;
                ans += r_m - height[r];
                r--;
            }
        }
        return ans;
    }
};
```
**C++ 知识点：**
- 代码用条件运算符更新 `l_m`、`r_m`，避免额外调用 `std::max`；两侧最高值只会增大。
- 循环条件 `l <= r` 会把最后一个相遇位置也处理一次。

### Python 代码
```python
class Solution:
    def trap(self, height: list[int]) -> int:
        n = len(height)
        l, r = 0, n-1
        l_m, r_m = 0, 0
        ans = 0
        while l<=r:
            if height[l]<=height[r]:
                if height[l]>l_m:
                    l_m = height[l]
                ans += l_m - height[l]
                l += 1
            else:
                if height[r]>r_m:
                    r_m = height[r]
                ans += r_m -height[r]
                r -= 1
        return ans
```
**Python 知识点：**
- Python 整数是任意精度整数，不会因累计水量超过固定整数位宽而溢出；C++ 的 `int` 则受题目约束影响。
- `l, r = 0, n - 1` 可同时初始化两个指针，之后必须确保每轮都移动其中一侧。

## 无重复字符的最长子串

**题目描述：** 给定字符串 `s`，请返回不含重复字符的最长连续子串长度。子串必须由原字符串中连续的一段字符组成；空字符串返回 `0`。

**示例：** `s = "abcabcbb"`，输出 `3`，最长子串之一为 `"abc"`。

**解题思路：**
1. 维护左边界 `l`，以及每个字符最近一次出现的下标。
2. 扫描到字符 `s[r]` 时，若它上次出现的位置仍在窗口内，就把 `l` 移到该位置后一格。
3. 更新当前窗口长度 `r - l + 1` 的最大值，并记录字符的新下标。

### C++ 代码
```cpp
class Solution {
public:
    int lengthOfLongestSubstring(string s) {
        unordered_map<char, int> seen;
        int l=0;
        int ans = 0;
        for(int r=0;r<s.length();++r){
            if(seen.contains(s[r]) && seen[s[r]]>=l){
                l = seen[s[r]]+1;
            }
            seen[s[r]] = r;
            ans = (ans<(r-l+1))?r-l+1:ans;
        }
        return ans;
    }
};
```
**C++ 知识点：**
- `seen.contains(s[r])` 先确认键存在，再读取 `seen[s[r]]`；`unordered_map::contains` 需要 C++20。
- 比较上次下标是否 `>= l` 很关键：旧重复字符若已落在窗口外，不能把窗口左边界倒退。

### Python 代码
```python
class Solution:
    def lengthOfLongestSubstring(self, s: str) -> int:
        seen = {}
        l = 0
        ans = 0
        for r,ch in enumerate(s):
            if ch in seen and seen[ch]>=l:
                l = seen[ch]+1
            seen[ch] = r
            ans = max(ans, r-l+1)
        return ans
```
**Python 知识点：**
- 用 `if ch in seen` 检查字典键后再取 `seen[ch]`，避免把下标 `0` 的真假误判为不存在。
- 字典记录的是最近下标，不是窗口中所有字符；覆盖旧下标即可。

## 找到字符串中所有字母异位词

**题目描述：** 给定只含小写英文字母的字符串 `s` 和非空字符串 `p`，返回 `s` 中所有与 `p` 字母种类及出现次数完全相同的连续子串起始下标。

**示例：** `s = "cbaebabacd"`，`p = "abc"`，输出 `[0, 6]`。

**解题思路：**
1. 统计 `p` 中 26 个字母的频次，并统计 `s` 开始处长度为 `len(p)` 的窗口。
2. 逐步右移固定长度窗口：加入新字符、移除离开窗口的字符。
3. 窗口频次与 `p` 的频次相同就记录窗口起点；长度不足时无需扫描。

### C++ 代码
```cpp
class Solution {
public:
    // 注意,c++中,两个数组不能直接用==判断相等,用std::equal(algorithm库)
    // 并且数组没有.begin,需要用begin(p_count)替代
    vector<int> findAnagrams(string s, string p) {
        int p_count[26] = {0};
        int win_count[26] = {0};
        int n=s.length(), m=p.length();
        if(n<m) return {};
        vector<int> ans;
        for(char ch:p){
            p_count[ch-'a']++;
        }
        for(int i=0;i<m;++i){
            win_count[s[i]-'a']++;
        }
        if(equal(begin(win_count),end(win_count),begin(p_count))) ans.push_back(0);
        for(int i=m;i<n;++i){
            win_count[s[i]-'a']++;
            win_count[s[i-m]-'a']--;
            if(equal(begin(win_count),end(win_count),begin(p_count))) ans.push_back(i-m+1);
        }
        return ans;
    }
};
```
**C++ 知识点：**
- 内置数组不能用 `==` 比较内容；这里用 `std::equal` 和 `begin` / `end` 比较两个频次数组。
- `ch - 'a'` 将小写字母映射为 `[0, 25]`，依赖题目限定字符范围。

### Python 代码
```python
class Solution:
    def findAnagrams(self, s: str, p: str) -> list[int]:
        p_count = [0]*26
        win_count = [0]*26
        ans = []
        if len(s)<len(p): return []
        for q in p:
            p_count[ord(q)-ord('a')] += 1
        for i in range(len(p)):
            win_count[ord(s[i])-ord('a')] += 1
        if win_count==p_count: ans.append(0)
        for r in range(len(p),len(s)):
            win_count[ord(s[r])-ord('a')] += 1
            win_count[ord(s[r-len(p)])-ord('a')] -= 1
            if win_count==p_count: ans.append(r-len(p)+1)
        return ans


```
**Python 知识点：**
- Python 列表的 `==` 会逐元素比较内容，因此两个 26 项频次数组可直接比较。
- `ord(ch) - ord('a')` 把小写字母转换为频次数组下标。

## 和为 K 的子数组

**题目描述：** 给定整数数组 `nums` 和整数 `k`，请统计元素和等于 `k` 的非空连续子数组个数。数组可含负数和零，位置不同的子数组分别计数。

**示例：** `nums = [1, 1, 1]`，`k = 2`，输出 `2`。

**解题思路：**
1. 遍历时维护当前前缀和 `prefix`。若之前出现过前缀和 `prefix - k`，两者之间的子数组和就是 `k`。
2. 哈希表记录每个前缀和出现的次数；初始将前缀和 `0` 记一次，以统计从数组开头开始的子数组。
3. 每一步先查询 `prefix - k` 的次数并加入答案，再登记当前 `prefix`，避免把空子数组计入。

### C++ 代码
```cpp
class Solution {
public:
    int subarraySum(vector<int>& nums, int k) {
        unordered_map<int,int> um;//记录某个前缀和值的出现次数
        int ans = 0, prefix = 0;
        um[prefix] = 1;
        for(int num:nums){
            prefix += num;
            if(um.contains(prefix-k)){
                ans += um[prefix-k];
            }
            um[prefix]++;
        }
        return ans;
    }
};
```
**C++ 知识点：**
- `um[0] = 1` 表示遍历任何元素之前有一个空前缀；`um[key]` 在键不存在时会插入值初始化的计数 `0`。
- 先查询再增加当前前缀和频次，能正确处理 `k == 0`。

### Python 代码
```python
class Solution:
    def subarraySum(self, nums: List[int], k: int) -> int:
        hashtable = {}
        prefix = 0
        ans = 0 
        hashtable[prefix] = 1 #前缀和更新就进行计数
        for x in nums:
            prefix += x
            ans += hashtable.get(prefix-k,0)
            hashtable[prefix] = hashtable.get(prefix,0) + 1
        return ans
```
**Python 知识点：**
- `dict.get(key, 0)` 可在键不存在时返回默认计数，而不必先判断键是否存在。
- 频次表保存“出现次数”而不只是出现过与否；同一前缀和重复出现会对应多个子数组。

## 滑动窗口最大值

**题目描述：** 给定整数数组 `nums` 和窗口大小 `k`，长度为 `k` 的窗口从左向右每次移动一格。请按窗口顺序返回每个窗口中的最大值；题目保证 `1 <= k <= len(nums)`。

**示例：** `nums = [1, 3, -1, -3, 5, 3, 6, 7]`，`k = 3`，输出 `[3, 3, 5, 5, 6, 7]`。

**解题思路：**
1. 用双端队列存下标，并保持这些下标对应的值从队首到队尾单调递减。
2. 每个新下标入队前，移除队尾所有不大于新值的元素；它们不可能再成为之后窗口的最大值。
3. 移除已滑出窗口的队首下标，队首对应值即当前窗口最大值。

### C++ 代码
```cpp
class Solution {
public:
    vector<int> maxSlidingWindow(vector<int>& nums, int k) {
        deque <int> dq;
        vector<int> ans;
        int n = nums.size();
        if(n<k) return {};

        for(int i=0;i<k;++i){
            while(!dq.empty() && nums[i]>nums[dq.back()]){
                dq.pop_back();
            }
            dq.push_back(i);
        }
        ans.push_back(nums[dq.front()]);
        for(int r=k;r<n;++r){
            if(dq.front()<r-k+1) dq.pop_front();
            while(!dq.empty() && nums[r]>nums[dq.back()]){
                dq.pop_back();
            }
            dq.push_back(r);
            ans.push_back(nums[dq.front()]);
        }
        return ans;
    }
};
```
**C++ 知识点：**
- 队列保存下标而非值，才能判断元素是否已经滑出窗口；`deque` 支持两端 O(1) 插入和删除。
- 用 `>` 保留相等值的较早下标，直到它过期；改成 `>=` 也可保留较新的相同最大值。

### Python 代码
```python
class Solution:
    def maxSlidingWindow(self, nums: List[int], k: int) -> List[int]:
        qu = deque()
        ans = []
        if len(nums)<k:return []

        for i in range(k):
            while(qu and nums[i]>nums[qu[-1]]):
                qu.pop()
            qu.append(i)
        ans.append(nums[qu[0]])

        for r in range(k, len(nums)):
            if(qu[0]<r-k+1):
                qu.popleft()
            while(qu and nums[r]>nums[qu[-1]]):
                    qu.pop()
            qu.append(r)
            ans.append(nums[qu[0]])
        return ans

```
**Python 知识点：**
- `collections.deque` 的 `popleft()` 是 O(1)；普通列表的 `pop(0)` 会搬移其余元素。
- 队列保存下标能同时取值 `nums[dq[0]]` 和判断窗口过期。

## 最小覆盖子串

**题目描述：** 给定字符串 `s` 和非空字符串 `t`，请返回 `s` 中包含 `t` 全部字符及相同重复次数的最短连续子串；若不存在则返回空字符串。

**示例：** `s = "ADOBECODEBANC"`，`t = "ABC"`，输出 `"BANC"`。

**解题思路：**
1. 统计 `t` 中每种字符还需要的数量，并记录尚未满足的不同字符种数。
2. 右边界向右扩展时扣减对应字符的需求；某种字符需求恰好降到 `0` 时，该种字符满足。
3. 所有字符满足后不断右移左边界，更新最短答案；移走必要字符导致需求重新大于 `0` 时停止收缩。

### C++ 代码
```cpp
class Solution {
public:
    string minWindow(string s, string t) {
        unordered_map<char, int> needs;
        int n=s.length(), m=t.length();
        if(n<m) return "";
        int l_ans=-1, r_ans=n;
        int l=0;
        for(char ch:t){
            needs[ch]++;
        }
        int kinds = needs.size();
        int getk = 0;
        for(int r=0;r<n;++r){
            needs[s[r]]--;
            if(needs[s[r]]==0){
                getk++;
            }
            while(getk==kinds){
                if(r-l<r_ans-l_ans){
                    r_ans = r;
                    l_ans = l;
                }
                needs[s[l]]++;
                if(needs[s[l]]>0){
                    getk--;
                }
                l++;
            }
        }
        return l_ans==-1?"":s.substr(l_ans,r_ans-l_ans+1);
    }
};
```
**C++ 知识点：**
- `unordered_map::operator[]` 读取未出现字符时会创建计数为 `0` 的键，因此窗口中多余字符的计数会变为负数。
- `substr(start, length)` 的第二个参数是长度；右端点包含在答案中时长度要加 `1`。

### Python 代码
```python
class Solution:
    def minWindow(self, s: str, t: str) -> str:
        n, m = len(s), len(t)
        if n<m: return ""
        needs = defaultdict(int)
        for ch in t:
            needs[ch] +=  1
        kinds = len(needs)
        getk = 0
        l_ans, r_ans = -1, n
        l, r = 0, 0
        # 窗口右扩展->满足条件记录->尝试缩短窗口
        for r in range(n):
            needs[s[r]] -= 1
            if needs[s[r]]==0:
                getk += 1
            while(getk==kinds):
                # 满足条件记录答案
                if(r-l<r_ans-l_ans):
                    l_ans, r_ans = l, r
                # 尝试缩短窗口,关键在于只有t里面的字符才可能出现needs[s[l]]>0
                needs[s[l]] += 1
                if needs[s[l]]>0:
                    getk -= 1
                l += 1
                
        return "" if l_ans==-1 else s[l_ans:r_ans+1]

```
**Python 知识点：**
- `defaultdict(int)` 访问新字符会自动得到 `0`；使用前需从 `collections` 导入。
- Python 切片右端不包含在结果中，所以包含 `r` 的窗口写成 `s[l:r + 1]`。

## 最大子数组和

**题目描述：** 给定非空整数数组 `nums`，返回和最大的非空连续子数组的元素和；数组元素可以为负数。

**示例：** `nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]`，输出 `6`，对应子数组 `[4, -1, 2, 1]`。

**解题思路：**
1. Kadane 写法：维护以当前位置结尾的最大子数组和；若前一段和不大于 `0`，就从当前元素重新开始。
2. 逐项更新全局最大和，不能把答案初始化为 `0`，否则全负数数组会得到错误结果。
3. 本题 Python 主实现使用分治：分别求左右半区答案，再计算跨越中点的最大后缀与最大前缀和。

### C++ 代码
```cpp
class Solution {
public:
    int maxSubArray(vector<int>& nums) {
        //基础思想就是,过去是负担就重新开始
        int temp = 0;
        int ans = INT_MIN;
        for(int num:nums){
            if(temp<=0){
                temp = num;
            }else{
                temp += num;
            }
            ans = (ans<temp)?temp:ans;
        }
        return ans;

    }
};
```
**C++ 知识点：**
- `INT_MIN` 用作非空数组最大和的初始值，避免全负数输入时返回 `0`。
- 范围 `for (int num : nums)` 会复制当前整数；这里不需要修改原数组元素。

### Python 代码
```python
class Solution:
    def maxSubArray1(self, nums: list[int]) -> int:
        cur = nums[0]
        ans = nums[0]
        for x in nums[1:]:
            cur = max(x, cur + x)
            ans = max(ans, cur)
        return ans
    def maxSubArray(self, nums: list[int]) -> int:
        def cross(l,m,r):
            s = 0
            left_sum = float('-inf')
            for i in range(m,l-1,-1):
                s += nums[i]
                left_sum = max(s,left_sum)
            s = 0
            right_sum = float('-inf')
            for i in range(m+1, r+1):
                s += nums[i]
                right_sum = max(s, right_sum)
            return left_sum + right_sum
        def solve(l,r):
            if(l==r): return nums[l]
            m = (l+r) // 2
            return max(solve(l,m), solve(m+1,r), cross(l,m,r))
        return solve(0,len(nums)-1)
```
**Python 知识点：**
- 代码同时保留 Kadane 版本 `maxSubArray1` 和分治主版本 `maxSubArray`；提交时调用同名入口实际指向后者。
- 分治函数 `solve` 在单元素区间作为递归基，Python 的 `//` 用于取得整数中点。

## 合并区间

**题目描述：** 给定由起点和终点组成的闭区间列表 `intervals`，请合并所有相交或端点相接的区间，并返回互不重叠的区间列表。

**示例：** `intervals = [[1, 3], [2, 6], [8, 10], [15, 18]]`，输出 `[[1, 6], [8, 10], [15, 18]]`。

**解题思路：**
1. 按区间起点升序排序。
2. 依次检查当前区间与结果中最后一个区间：若前者终点小于当前起点，就新增区间；否则合并并扩大终点。
3. 遍历结束后，结果中的区间已按起点排序且彼此不重叠。

### C++ 代码
```cpp
class Solution {
public:
    vector<vector<int>> merge(vector<vector<int>>& intervals) {
        sort(intervals.begin(), intervals.end(),
             [](const auto& a, const auto& b){ return a[0] < b[0]; });

        vector<vector<int>> res;
        res.reserve(intervals.size());

        for (const auto& interval : intervals) {
            if (res.empty() || res.back()[1] < interval[0]) {
                res.push_back(interval);
            } else {
                res.back()[1] = std::max(res.back()[1], interval[1]);
            }
        }
        return res;
    }
};
```
**C++ 知识点：**
- 排序比较器是 lambda：`[](const auto& a, const auto& b)` 按首元素比较，引用参数避免复制区间。
- `res.back()` 只能在 `res` 非空时调用，因此代码先用 `res.empty()` 保护。

### Python 代码
```python
class Solution:
    def merge(self, intervals: list[list[int]]) -> list[list[int]]:
        intervals.sort(key=lambda x:x[0])
        res = []
        for interval in intervals:
            if not res or res[-1][1]<interval[0]:
                res.append(interval)
            else:
                res[-1][1] = max(res[-1][1], interval[1])
        return res
```
**Python 知识点：**
- `intervals.sort(key=lambda x: x[0])` 根据起点原地排序；`key` 函数只需返回排序依据。
- `res.append(interval)` 保存的是同一个内层列表引用，随后修改 `res[-1][1]` 也会改到原输入中的对应区间。

## 轮转数组

**题目描述：** 给定非空整数数组 `nums` 和非负整数 `k`，请将数组整体向右轮转 `k` 个位置，并原地修改。例如末尾元素轮转后回到数组开头。

**示例：** `nums = [1, 2, 3, 4, 5, 6, 7]`，`k = 3`，原地修改为 `[5, 6, 7, 1, 2, 3, 4]`。

**解题思路：**
1. 先令有效轮转步数为 `k % n`，其中 `n` 是数组长度。
2. 代码实现了两种方法：循环替换沿置换环搬移元素；三次反转则先反转全数组，再分别反转前 `k` 项和剩余部分。
3. 当 `k` 为 `0` 或数组长度的倍数时，结果保持不变。

### C++ 代码
```cpp
class Solution {
public:
    void reverse(vector<int>& nums, int l, int r){
        int temp;
        while(l<r){
            temp = nums[l];
            nums[l] = nums[r];
            nums[r] = temp;
            l++;r--;
        }
    }
    void rotate(vector<int>& nums, int k) {
        int n = nums.size();
        k %= n;

        int count = 0;
        int start = 0;
        int cur, prev, nxt, temp;
        while(count<n){
            cur = start;
            prev = nums[start];
            while(1){
                nxt = (cur+k)%n;
                temp = nums[nxt];
                nums[nxt] = prev;
                prev = temp;
                cur = nxt;
                count++;
                if(cur==start){
                    break;
                }
            }
            start++;
        }
    }
    void rotate1(vector<int>& nums, int k) {
        int n = nums.size();
        k %= n;
        
        reverse(nums, 0, n-1);
        reverse(nums, 0, k-1);
        reverse(nums, k, n-1);
    }
};
```
**C++ 知识点：**
- `k %= n` 将步数缩到 `[0, n - 1]`；该代码依赖题目保证数组非空，空 `vector` 会导致除以零。
- 反转函数的左右端点是闭区间，调用时要确认 `k == 0` 对应的 `0..-1` 区间不会进入循环。

### Python 代码
```python
class Solution:
    def rotate(self, nums: list[int], k: int) -> None:
        n = len(nums)
        k %= n
        count = 0
        start = 0
        while(count < n):
            cur = start
            prev = nums[start]
            while True:
                nxt = (cur+k)%n
                nums[nxt], prev = prev, nums[nxt]
                cur = nxt
                count += 1
                if cur == start:
                    break
            start += 1

    def rotate1(self, nums: list[int], k: int) -> None:
        def reverseNums(l: int, r: int) -> None:
            while(l<r):
                nums[l], nums[r] = nums[r], nums[l]
                l += 1
                r -= 1
        n = len(nums)
        k %= n
        reverseNums(0,n-1)
        reverseNums(0,k-1)
        reverseNums(k,n-1)
        
            
```
**Python 知识点：**
- `nums[a], nums[b] = nums[b], nums[a]` 可交换列表元素，不需临时变量。
- 与 C++ 相同，`k %= n` 之前需有 `n > 0`；题目给出的非空保证满足此前提。

## 除了自身以外数组的乘积

**题目描述：** 给定整数数组 `nums`，构造等长数组 `answer`，使 `answer[i]` 等于除 `nums[i]` 外所有元素的乘积。不能使用除法，且题目要求 O(n) 时间。

**示例：** `nums = [1, 2, 3, 4]`，输出 `[24, 12, 8, 6]`。

**解题思路：**
1. 先从左向右遍历，让 `answer[i]` 保存 `i` 左侧所有元素的乘积。
2. 再从右向左维护右侧乘积，将它乘入 `answer[i]`，然后把当前元素加入右侧乘积。
3. 除输出数组外只维护常数个变量，零元素也无需单独分支。

### C++ 代码
```cpp
class Solution {
public:
    vector<int> productExceptSelf(vector<int>& nums) {
        int n = nums.size();
        vector<int> ans(n,1);
        for(int i=1;i<n;++i){
            ans[i] = ans[i-1]*nums[i-1];
        }
        int suffix = 1;
        for(int i=n-1;i>-1;--i){
            ans[i] *= suffix;
            suffix *= nums[i];
        }
        return ans;
    }
};
```
**C++ 知识点：**
- `ans` 先保存前缀积，第二趟用 `suffix` 累积后缀积并乘回；这样无需再建一个后缀数组。
- 乘积使用 `int`，正确性依赖题目保证中间结果和答案处于该类型范围内。

### Python 代码
```python
class Solution:
    def productExceptSelf(self, nums: List[int]) -> List[int]:
        n = len(nums)
        ans = [1]*n
        for i in range(1,n):
            ans[i] = ans[i-1]*nums[i-1]
        suffix = 1
        for i in range(n-1,-1,-1):
            ans[i] = ans[i]*suffix
            suffix *= nums[i]
        return ans
```
**Python 知识点：**
- `[1] * n` 在这里可安全初始化，因为整数不可变；可变内层列表不适合用同样方式创建多行矩阵。
- 第二趟从 `range(n - 1, -1, -1)` 倒序遍历，终点 `-1` 不包含在范围内。

## 缺失的第一个正数

**题目描述：** 给定未排序整数数组 `nums`，请返回数组中没有出现的最小正整数。要求在线性时间内完成，并且除原数组外只使用常数额外空间。

**示例：** `nums = [3, 4, -1, 1]`，输出 `2`。

**解题思路：**
1. 长度为 `n` 的数组中，答案只可能在 `1` 到 `n + 1` 之间。
2. 把每个处于 `[1, n]` 范围内的数交换到下标 `数值 - 1` 的位置；若目标位置已放着相同值就停止交换。
3. 从下标 `0` 开始找第一个不满足 `nums[i] == i + 1` 的位置，其对应值就是答案；若都匹配则答案为 `n + 1`。

### C++ 代码
```cpp
class Solution {
public:
    int firstMissingPositive1(vector<int>& nums) {
        sort(nums.begin(),nums.end());
        int expected = 1;
        for(int num:nums){
            if(num>expected){
                return expected;
            }
            if(num==expected){
                expected++;
            }
        }
        return expected;
    }
    int firstMissingPositive(vector<int>& nums) {
        int n =nums.size();
        int j;
        for(int i=0;i<n;++i){
            while((nums[i]>=1 && nums[i]<=n) && nums[i]!=nums[nums[i]-1]){
                j = nums[i]-1;
                std::swap(nums[i], nums[j]);
            }
        }
        for(int i=0;i<n;++i){
            if(static_cast<long long>(nums[i])-1!=i){
                return i+1;
            }
        }
        return n+1;
    }
};
```
**C++ 知识点：**
- 主实现通过原地交换把数值 `x` 放到下标 `x - 1`，辅助排序版本不满足题目要求的线性时间。
- `static_cast<long long>(nums[i]) - 1` 在减法前扩宽类型，避免 `INT_MIN - 1` 发生有符号溢出。

### Python 代码
```python
class Solution:
    def firstMissingPositive(self, nums: list[int]) -> int:
        # 先排座位
        n = len(nums)
        for i in range(n):
            while(0<nums[i]<=n and nums[i]!=nums[nums[i]-1]):
                j = nums[i] - 1
                nums[i], nums[j] = nums[j], nums[i]
        # 再遍历座位
        for i in range(n):
            if nums[i]-1!=i:
                return i+1
        
        
        return n+1
```
**Python 知识点：**
- `0 < nums[i] <= n` 是 Python 链式比较，等价于两个条件同时成立。
- Python 整数无固定宽度溢出；原地交换用多目标赋值，交换前右侧值会先求出。

## 矩阵置零

**题目描述：** 给定非空二维矩阵 `matrix`，若某个位置原本为 `0`，则将该位置所在的整行和整列都置为 `0`。必须原地修改，不能让新写入的零继续触发其他行列。

**示例：** `matrix = [[1, 1, 1], [1, 0, 1], [1, 1, 1]]`，修改为 `[[1, 0, 1], [0, 0, 0], [1, 0, 1]]`。

**解题思路：**
1. 先单独记录第一行和第一列原本是否含零，因为它们随后要充当标记区。
2. 扫描其余单元格；遇到零时，将对应行首和列首位置标为零。
3. 根据标记清零内部区域，最后按两个布尔标记处理第一行和第一列。Python 代码还保留了使用独立行列标记数组的版本。

### C++ 代码
```cpp
class Solution {
public:
    void setZeroes(vector<vector<int>>& matrix) {
        bool first_row=false, first_col=false;
        int m=matrix.size(), n=matrix[0].size();
        for(int num:matrix[0]){//首行
            if(num==0){
                first_row=true;
                break;
            }
        }
        for(int i=0;i<m;++i){
            if(matrix[i][0]==0){
                first_col=true;
                break;
            }
        }
        for(int i=1;i<m;++i){
            for(int j=1;j<n;++j){
                if(matrix[i][j]==0){
                    matrix[i][0]=0;
                    matrix[0][j]=0;
                }
            }
        }
        for(int i=1;i<m;++i){
            for(int j=1;j<n;++j){
                if(matrix[i][0]==0 || matrix[0][j]==0){
                    matrix[i][j]=0;
                }
            }
        }
        if(first_row){
            for(int j=0;j<n;++j){
                matrix[0][j]=0;
            }
        }
        if(first_col){
            for(int i=0;i<m;++i){
                matrix[i][0]=0;
            }
        }
    }
};
```
**C++ 知识点：**
- 第一行和第一列同时承担标记作用，因此必须先保存它们原本是否含零，不能直接清零后再判断。
- 参数是二维 `vector` 的非 const 引用，标记写入会直接改变输入矩阵。

### Python 代码
```python
class Solution:
    def setZeroes1(self, matrix: list[list[int]]) -> None:
        m, n = len(matrix), len(matrix[0])
        row = [False]*m
        col = [False]*n
        for i in range(m):
            for j in range(n):
                if(matrix[i][j]==0):
                    row[i], col[j] = True, True
        for i in range(m):
            for j in range(n):
                if(row[i] or col[j]):
                    matrix[i][j] = 0
    def setZeroes(self, matrix: list[list[int]]) -> None:
        m, n = len(matrix), len(matrix[0])
        first_row = False
        first_col = False
        for i in range(n):
            if not matrix[0][i]:
                first_row = True
                break
        for j in range(m):
            if not matrix[j][0]:
                first_col = True
                break
        for i in range(1,m):
            for j in range(1,n):
                if(matrix[i][j]==0):
                    matrix[i][0], matrix[0][j] = 0, 0
        for i in range(1,m):
            for j in range(1,n):
                if(not matrix[i][0] or not matrix[0][j]):
                    matrix[i][j] = 0
        if first_row:
            for j in range(n):
                matrix[0][j] = 0
        if first_col:
            for i in range(m):
                matrix[i][0] = 0
```
**Python 知识点：**
- `setZeroes1` 用 `row`、`col` 额外数组标记；主方法复用矩阵首行首列来省空间。
- 布尔矩阵应写成 `[[False] * n for _ in range(m)]`；`[[False] * n] * m` 会让所有行引用同一个列表。

## 螺旋矩阵

**题目描述：** 给定非空 `m × n` 矩阵 `matrix`，请从左上角开始按顺时针螺旋顺序遍历，并返回所有元素组成的列表。

**示例：** `matrix = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]`，输出 `[1, 2, 3, 6, 9, 8, 7, 4, 5]`。

**解题思路：**
1. 用 `top`、`bottom`、`left`、`right` 表示尚未遍历的矩形边界。
2. 依次遍历上边、右边、下边、左边，每走完一条边就收缩相应边界。
3. 遍历下边和左边前检查边界是否仍有效，避免单行或单列矩阵被重复加入。

### C++ 代码
```cpp
class Solution {
public:
    vector<int> spiralOrder(vector<vector<int>>& matrix) {
        //4边界法
        int m = matrix.size(), n = matrix[0].size();
        int left = 0, right = n-1;
        int top = 0, bottom = m-1;
        vector<int> ans;
        ans.reserve(m*n);

        while(left<=right && top<=bottom){
            for(int i=left;i<=right;++i){
                ans.push_back(matrix[top][i]);
            }top++;
            
            for(int i=top;i<=bottom;++i){
                ans.push_back(matrix[i][right]);
            }right--;

            if(left<=right && top<=bottom){
                for(int i=right;i>=left;--i){
                    ans.push_back(matrix[bottom][i]);
                }bottom--;
            }

            if(left<=right && top<=bottom){
                for(int i=bottom;i>=top;--i){
                    ans.push_back(matrix[i][left]);
                }left++;
            }
        }
        return ans;
    }
};
```
**C++ 知识点：**
- 边界变量使用有符号整数，允许 `right` 或 `bottom` 在收缩后变为 `-1` 并参与结束判断。
- 矩阵以 `vector<vector<int>>` 表示，行数和列数需分别从外层和首行取得。

### Python 代码
```python
class Solution:
    def spiralOrder(self, matrix: list[list[int]]) -> list[int]:
        # 右下左上的顺序,关键在于每次走完一行列,就会有边界收缩的效果,可以做visited,但是额外空间太大,四个变量记录边界即可
        m, n = len(matrix), len(matrix[0])
        left, right = 0, n-1
        top, bottom = 0, m-1
        ans = []
        # 在移动之前需要进行判断,是否满足可移动条件
        while left<=right and top<=bottom:
            for i in range(left, right+1):
                ans.append(matrix[top][i])
            top += 1

            # 向下走的时候,经过分析和尝试,不判断也不会影响结果
            for i in range(top, bottom+1):
                ans.append(matrix[i][right])
            right -= 1
        
            if left<=right and top<=bottom:
                for i in range(right, left-1, -1):
                    ans.append(matrix[bottom][i])
                bottom -= 1
            
            if left<=right and top<=bottom:
                for i in range(bottom, top-1, -1):
                    ans.append(matrix[i][left])
                left += 1
        return ans
```
**Python 知识点：**
- 用 `len(matrix)` 和 `len(matrix[0])` 分别得到行数与列数；题目保证矩阵非空。
- 收缩边界后仍可能留下一行或一列，因此下半圈遍历需要再次检查 `top <= bottom`、`left <= right`。

## 旋转图像

**题目描述：** 给定 `n × n` 二维矩阵 `matrix`，请将矩阵原地顺时针旋转 90 度；不得另建矩阵保存结果。

**示例：** `matrix = [[1, 2], [3, 4]]`，修改为 `[[3, 1], [4, 2]]`。

**解题思路：**
1. 沿主对角线转置矩阵，使行列坐标互换。
2. 转置时只处理对角线下方（或上方），避免把已经交换的元素再换回来。
3. 逐行反转，完成顺时针 90 度旋转。

### C++ 代码
```cpp
class Solution {
public:
    void T(vector<vector<int>>& matrix,int n){
        for(int i=0;i<n;++i){
            for(int j=0;j<i;++j){
                swap(matrix[i][j], matrix[j][i]);
            }
        }
    }
    void row_reverse(vector<vector<int>>& matrix,int n){
        for(int i=0;i<n;++i){
            int left=0, right=n-1;
            while(left<right){
                swap(matrix[i][left],matrix[i][right]);
                left++;right--;
            }
        }
    }
    void rotate(vector<vector<int>>& matrix) {
        //先转置,再逐行反转
        int n=matrix.size();
        T(matrix,n);
        row_reverse(matrix,n);
    }
};
```
**C++ 知识点：**
- `swap(matrix[i][j], matrix[j][i])` 需要包含提供 `std::swap` 的标准头文件；LeetCode 环境通常预置常用头文件。
- 只遍历 `j < i` 可以让每对对称元素交换一次；再逐行交换首尾元素。

### Python 代码
```python
class Solution:
    def rotate(self, matrix: list[list[int]]) -> None:
        def T(matrix, n):
            for i in range(n):
                for j in range(i):
                    matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]
        def row_reverse(matrix,n):
            for i in range(n):
                left, right = 0, n-1
                while(left<right):
                    matrix[i][left], matrix[i][right] = matrix[i][right], matrix[i][left]
                    left += 1
                    right -= 1
        n = len(matrix)
        T(matrix,n)
        row_reverse(matrix,n)
```
**Python 知识点：**
- 矩阵及其行都是可变列表，所以对称位置赋值会原地修改输入。
- 多目标赋值可直接交换 `matrix[i][j]` 与 `matrix[j][i]`，同样只需访问对角线一侧。

## 搜索二维矩阵 II

**题目描述：** 给定整数矩阵 `matrix` 和目标值 `target`。矩阵每行从左到右递增、每列从上到下递增；请判断目标值是否存在。

**示例：** `matrix = [[1, 4, 7], [2, 5, 8], [3, 6, 9]]`，`target = 6`，输出 `true`。

**解题思路：**
1. 从右上角开始查找；该位置是当前行最大值，也是当前列最小值。
2. 当前值大于目标时，整列都不可能是答案，向左移；当前值小于目标时，整行都不可能是答案，向下移。
3. 越出矩阵边界仍未命中时返回 `false`。

### C++ 代码
```cpp
class Solution {
public:
    bool searchMatrix(vector<vector<int>>& matrix, int target) {
        int m=matrix.size(), n=matrix[0].size();
        int i=0, j=n-1;
        while(i<m && j>=0){
            if(target==matrix[i][j]){
                return true;
            }else if(target>matrix[i][j]){
                i++;
            }else{
                j--;
            }
        }
        return false;
    }
};
```
**C++ 知识点：**
- 列下标 `j` 用有符号 `int`，这样减到 `-1` 后可直接判断；无符号下标减一可能回绕成极大值。
- 二维 `vector` 的 `matrix[i][j]` 访问是 O(1)，每一步至少排除一行或一列。

### Python 代码
```python
class Solution:
    def searchMatrix(self, matrix: List[List[int]], target: int) -> bool:
        m, n = len(matrix), len(matrix[0])
        i, j = 0, n-1
        while(0<=i<=m-1 and 0<=j<=n-1):
            if(target==matrix[i][j]):
                return True
            elif(target<matrix[i][j]):
                j -= 1
            else:
                i += 1
        return False
```
**Python 知识点：**
- `0 <= i <= m - 1` 是链式比较，等价于 `0 <= i and i <= m - 1`。
- 从右上角开始后，指针只能向左或向下，最多移动 `m + n` 步。

## 相交链表

**题目描述：** 给定两个无环单链表 `headA` 和 `headB`，返回它们开始共享的第一个节点；若没有共享节点则返回空。相交按节点身份判断，不是节点值相等。

**示例：** 链表 A 为 `4 → 1 → 8 → 4 → 5`，链表 B 为 `5 → 6 → 1 → 8 → 4 → 5`，两链表共享从值为 `8` 的同一节点开始的尾部，返回该节点。

**解题思路：**
1. 分别用指针遍历两个链表；到达末尾后改从另一个链表头重新开始。
2. 若链表相交，两指针最终走过相同总长度并在共享节点相遇；若不相交，则同时到达空节点。
3. 比较的是节点本身而非 `val`，因此相同数值的不同节点不算相交。

### C++ 代码
```cpp
/**
 * Definition for singly-linked list.
 * struct ListNode {
 *     int val;
 *     ListNode *next;
 *     ListNode(int x) : val(x), next(NULL) {}
 * };
 */
class Solution {
public:
    ListNode *getIntersectionNode(ListNode *headA, ListNode *headB) {
        // 关键就是都走同样数量个节点
        ListNode* pa = headA;
        ListNode* pb = headB;

        while(pa!=pb){
            pa = (pa==nullptr)?headB:pa->next;
            pb = (pb==nullptr)?headA:pb->next;
        }
        return pa;
        
    }
};
```
**C++ 知识点：**
- `ListNode*` 保存节点地址，`pa == pb` 比较的是地址身份；`pa->next` 是通过指针访问成员。
- `nullptr` 表示空指针；条件运算符可在到达末尾时切换到另一条链表头。

### Python 代码
```python
# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, x):
#         self.val = x
#         self.next = None

class Solution:
    def getIntersectionNode(self, headA: ListNode, headB: ListNode) -> Optional[ListNode]:
        pa = headA
        pb = headB
        while(pa!=pb):
            pa = headB if pa is None else pa.next
            pb = headA if pb is None else pb.next
        return pa
```
**Python 知识点：**
- 链表引用比较要表达节点身份；普通 LeetCode `ListNode` 未重载相等运算时 `==` 与身份比较一致，写 `is` 更明确。
- `Optional[ListNode]` 表示变量既可能是节点，也可能是 `None`。

## 反转链表

**题目描述：** 给定单链表头节点 `head`，请反转链表中所有节点的指向，并返回反转后的新头节点。空链表仍返回空。

**示例：** `1 → 2 → 3 → 4 → 5`，反转后为 `5 → 4 → 3 → 2 → 1`。

**解题思路：**
1. 用 `prev` 保存已反转部分的头，`cur` 指向当前待处理节点。
2. 每轮先保存 `cur.next`，再令 `cur.next = prev`，然后将 `prev`、`cur` 向前推进。
3. 遍历结束时 `prev` 指向新头节点。

### C++ 代码
```cpp
/**
 * Definition for singly-linked list.
 * struct ListNode {
 *     int val;
 *     ListNode *next;
 *     ListNode() : val(0), next(nullptr) {}
 *     ListNode(int x) : val(x), next(nullptr) {}
 *     ListNode(int x, ListNode *next) : val(x), next(next) {}
 * };
 */
class Solution {
public:
    ListNode* reverseList(ListNode* head) {
        ListNode* prev = nullptr;
        ListNode* cur = head;
        while(cur!=nullptr){
            ListNode* nxt = cur->next;
            cur->next = prev;
            prev = cur;
            cur = nxt;
        }
        return prev;
    }
};
```
**C++ 知识点：**
- 修改 `cur->next` 前必须先保存原来的后继 `nxt`，否则后半段链表会丢失。
- 空指针用 `nullptr` 表示；函数只重连节点，没有创建新节点。

### Python 代码
```python
# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next
class Solution:
    def reverseList(self, head: ListNode | None) -> ListNode | None:
        prev = None
        cur = head
        while(cur):
            nxt = cur.next
            cur.next = prev
            prev = cur
            cur = nxt
        return prev

```
**Python 知识点：**
- `cur = None` 可作为已反转部分的前驱边界，之后通过 `cur.next` 重连节点。
- `ListNode | None` 是 Python 3.10 起的联合类型标注写法。

## 回文链表

**题目描述：** 给定单链表头节点 `head`，判断从头到尾读取的节点值是否构成回文序列。空链表和只有一个节点的链表均视为回文。

**示例：** `1 → 2 → 2 → 1`，输出 `true`。

**解题思路：**
1. 快慢指针找到前半部分末尾；奇数长度时慢指针停在正中间，偶数长度时停在中间靠左节点。
2. 反转后半部分链表，再从头节点与反转后的后半部分头节点同时向前比较。
3. 任何对应值不同就不是回文；全部匹配则是回文。当前实现会保留反转后的链表结构，不会恢复原链表。

### C++ 代码
```cpp
/**
 * Definition for singly-linked list.
 * struct ListNode {
 *     int val;
 *     ListNode *next;
 *     ListNode() : val(0), next(nullptr) {}
 *     ListNode(int x) : val(x), next(nullptr) {}
 *     ListNode(int x, ListNode *next) : val(x), next(next) {}
 * };
 */
class Solution {
public:
    ListNode* reverseLinked(ListNode* head){
        ListNode* prev = nullptr;
        ListNode* cur = head;
        while(cur){
            ListNode* nxt = cur->next;
            cur->next = prev;
            prev = cur;
            cur = nxt;
        }
        return prev;
    }
    bool isPalindrome(ListNode* head) {
        //快慢指针找中间,反转后面再遍历
        if(!head || head->next==nullptr){
            return true;
        }
        ListNode* fast = head, *slow = head;
        //快指针到最后一个位置,慢指针到前半最后一个位置(偶数为中间靠左,奇数为中间)
        while(fast->next!=nullptr && fast->next->next!=nullptr){
            fast = fast->next->next;
            slow = slow->next;
        }
        //反转后面
        slow->next = reverseLinked(slow->next);
        slow = slow->next;
        ListNode* cur = head;
        while(slow){
            if(cur->val!=slow->val){
                return false;
            }
            slow = slow->next;
            cur = cur->next;
        }
        return true;
    }
};
```
**C++ 知识点：**
- 循环条件同时检查 `fast->next` 和 `fast->next->next`，保证每次快指针前进两步时不会解引用空指针。
- 反转后半段链表会修改原链表；若调用方要求结构不变，比较后还需再反转一次恢复。

### Python 代码
```python
# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next
class Solution:  # 分三步：找到前半段尾节点、反转后半段链表、同时遍历前后两半比较
    def NodeofFirstHalf(self, head):
        fast, slow = head, head
        while(fast.next is not None and fast.next.next is not None):
            fast = fast.next.next
            slow = slow.next
        return slow
    
    def reverseLinked(self, head):
        prev = None
        cur = head
        while(cur):
            nxt = cur.next
            cur.next = prev
            prev = cur
            cur = nxt
        return prev
    
    def judgment(self, first, second):
        while(second):
            if(first.val!=second.val):
                return False
            first = first.next
            second = second.next
        return True
    
    def isPalindrome(self, head: Optional[ListNode]) -> bool:
        if not head or not head.next:
            return True
        firstHalfNode = self.NodeofFirstHalf(head)
        firstHalfNode.next = self.reverseLinked(firstHalfNode.next)
        return self.judgment(head, firstHalfNode.next) 
```
**Python 知识点：**
- 辅助方法作为类实例方法调用时要显式传入 `self`，例如 `self.reverseLinked(...)`。
- 入口先判断 `not head or not head.next`，避免空链表在找中点时访问 `None.next` 报错。
- 反转后半链表会改变原链表结构；若调用方要求结构不变，比较后还需再反转一次恢复。

## 环形链表

**题目描述：** 给定单链表头节点 `head`，判断链表中是否存在环。若沿 `next` 指针最终会再次到达已经访问过的节点，则链表有环。

**示例：** `head = [3, 2, 0, -4]`，尾节点连接到下标 `1` 的节点，输出 `true`。

**解题思路：**
1. 设置慢指针每次走一步、快指针每次走两步。
2. 若链表无环，快指针会先到达空节点；若有环，快慢指针最终会在环内相遇。
3. 比较相遇的节点身份即可判断，不能只比较节点值。

### C++ 代码
```cpp
/**
 * Definition for singly-linked list.
 * struct ListNode {
 *     int val;
 *     ListNode *next;
 *     ListNode(int x) : val(x), next(NULL) {}
 * };
 */
class Solution {
public:
    bool hasCycle(ListNode *head) {
        //关键在于,快慢指针找相交节点的思路
        ListNode *fast=head,*slow=head;
        while(fast && fast->next){
            fast = fast->next->next;
            slow = slow->next;
            if(fast==slow){
                return true;
            }
        }
        return false;
    }
};
```
**C++ 知识点：**
- `while (fast && fast->next)` 先检查指针非空，再安全地读取后继；`&&` 会短路。
- 快慢指针应比较指针地址，而不是 `fast->val` 与 `slow->val`。

### Python 代码
```python
# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, x):
#         self.val = x
#         self.next = None

class Solution:
    def hasCycle(self, head: Optional[ListNode]) -> bool:
        if not head: return False
        fast, slow = head, head
        while(fast.next is not None and fast.next.next is not None):
            fast = fast.next.next
            slow = slow.next
            if(fast is slow):
                return True
        return False
```
**Python 知识点：**
- `fast is slow` 明确比较两个变量是否引用同一个节点；节点值相同不足以证明相遇。
- 快指针每次前进前要确保它和 `fast.next` 都不是 `None`。

## 环形链表 II

**题目描述：** 给定单链表头节点 `head`，若链表存在环，返回环的入口节点；若不存在环，返回空节点。

**示例：** `head = [3, 2, 0, -4]`，尾节点连接到下标 `1` 的节点，返回下标 `1`、值为 `2` 的节点。

**解题思路：**
1. 先用快慢指针判断是否有环，并记录两指针在环内的相遇节点。
2. 若相遇，将一根指针放回链表头，另一根留在相遇处。
3. 两指针每次各走一步，再次相遇的位置就是环入口；若第一步未相遇则返回空。

### C++ 代码
```cpp
/**
 * Definition for singly-linked list.
 * struct ListNode {
 *     int val;
 *     ListNode *next;
 *     ListNode(int x) : val(x), next(NULL) {}
 * };
 */
class Solution {
public:
    ListNode *detectCycle(ListNode *head) {
        //关键在于,快慢指针,加上环的部分和其余部分是相交
        ListNode *fast=head,*slow=head;
        bool flag = false;
        while(fast && fast->next){
            fast = fast->next->next;
            slow = slow->next;
            if(fast==slow){
                flag = true;
                break;
            }
        }
        fast = head;
        while(flag && fast!=slow){
            fast = fast->next;
            slow = slow->next;
        }
        return flag?fast:nullptr;
    }
};
```
**C++ 知识点：**
- `flag` 用来区分快慢指针是否真的相遇；没有相遇时不能套用入口定位步骤。
- 返回 `ListNode*` 是返回原链表中的节点地址，不需要复制节点。

### Python 代码
```python
# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, x):
#         self.val = x
#         self.next = None

class Solution:
    def detectCycle(self, head: Optional[ListNode]) -> Optional[ListNode]:
        # 1.快慢指针看是否有环 2.开头和环内节点开始找相交,交点就是入环第一个节点
        fast=slow=head
        while(fast and fast.next):
            fast = fast.next.next
            slow = slow.next
            if(fast is slow):
                fast = head
                while(fast is not slow):
                    fast = fast.next
                    slow = slow.next
                return fast
        return None
```
**Python 知识点：**
- `fast = head` 是让变量重新引用头节点，不会复制链表。
- `while fast and fast.next` 利用短路顺序防止访问空指针；入口比较用节点身份。

## 合并两个有序链表

**题目描述：** 给定两个按非递减顺序排列的单链表 `list1` 和 `list2`，请合并成一个同样有序的链表并返回头节点。可以直接复用输入链表中的节点。

**示例：** `list1 = [1, 2, 4]`，`list2 = [1, 3, 4]`，输出 `[1, 1, 2, 3, 4, 4]`。

**解题思路：**
1. 用两个指针分别查看两条链表当前节点，每次把较小节点接到合并链表末尾。
2. 被接入的链表指针向后移动，合并链表尾指针也向后移动。
3. 其中一条链表耗尽后，将另一条剩余部分整体接到末尾。

### C++ 代码
```cpp
/**
 * Definition for singly-linked list.
 * struct ListNode {
 *     int val;
 *     ListNode *next;
 *     ListNode() : val(0), next(nullptr) {}
 *     ListNode(int x) : val(x), next(nullptr) {}
 *     ListNode(int x, ListNode *next) : val(x), next(next) {}
 * };
 */
class Solution {
public:
    ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {
        if(!(list1&&list2)){
            return list1?list1:list2;
        }
        ListNode *dummy = new(ListNode);
        ListNode *p1=list1, *p2=list2, *cur=dummy;
        while(p1 && p2){
            if(p1->val<=p2->val){
                cur->next = p1;
                p1 = p1->next;
                cur = cur->next;
            }else{
                cur->next = p2;
                p2 = p2->next;
                cur = cur->next;
            }
        }
        if(p1) cur->next = p1;
        if(p2) cur->next = p2;
        return dummy->next;
    }
};
```
**C++ 知识点：**
- 代码中的 `new ListNode`（或 `new(ListNode)`）在堆上创建哑节点；若使用动态分配，需考虑释放内存，局部栈对象通常更适合作哑节点。
- 通过 `ListNode*` 重连原节点，不会复制节点值或节点对象。

### Python 代码
```python
# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next
class Solution:
    def mergeTwoLists(self, list1: ListNode | None, list2: ListNode | None) -> ListNode | None:
        if not list1 or not list2:
            return list1 if not list2 else list2
        p1 = list1
        p2 = list2
        if(p1.val<=p2.val):
            ans = p1
            p1 = p1.next
        else:
            ans = p2
            p2 = p2.next
        cur = ans
        while(p1 and p2):
            if(p1.val<=p2.val):
                cur.next = p1
                p1 = p1.next
                cur = cur.next
            else:
                cur.next = p2
                p2 = p2.next
                cur = cur.next
        if(p1):
            cur.next = p1
        if(p2):
            cur.next = p2
        return ans
```
**Python 知识点：**
- Python 版本同样重连输入节点的 `next`，没有构造每个值的新节点。
- `list1 if ... else ...` 是条件表达式，可在一行中选择尚未耗尽的链表。

## 两数相加

**题目描述：** 两个非空单链表 `l1`、`l2` 分别以逆序存储一个非负整数的各位数字，每个节点存一位。请将两数相加，并以相同的逆序链表形式返回结果。

**示例：** `l1 = [2, 4, 3]`，`l2 = [5, 6, 4]`，输出 `[7, 0, 8]`，表示 `342 + 465 = 807`。

**解题思路：**
1. 从两个链表头部同时开始逐位相加，不足位数的一侧按 `0` 处理。
2. 每轮用 `sum % 10` 生成当前位，用 `sum / 10` 的整数商更新进位。
3. 只要仍有输入节点或进位就继续；用哑节点简化结果链表的首节点处理。

### C++ 代码
```cpp
/**
 * Definition for singly-linked list.
 * struct ListNode {
 *     int val;
 *     ListNode *next;
 *     ListNode() : val(0), next(nullptr) {}
 *     ListNode(int x) : val(x), next(nullptr) {}
 *     ListNode(int x, ListNode *next) : val(x), next(next) {}
 * };
 */
class Solution {
public:
    ListNode* addTwoNumbers(ListNode* l1, ListNode* l2) {
        ListNode* p1 = l1;
        ListNode* p2 = l2;
        int carry = 0;
        ListNode dummy = ListNode();
        ListNode* cur = &dummy;
        while(p1 || p2 || carry){
            int val1 = p1?p1->val:0;
            int val2 = p2?p2->val:0;
            int sum_ = val1+val2+carry;
            cur->next = new ListNode(sum_%10);
            cur = cur->next;
            carry = sum_ / 10;
            if(p1) p1=p1->next;
            if(p2) p2=p2->next;
        }
        return dummy.next;
    }
};
```
**C++ 知识点：**
- C++ 整数除法对非负整数执行向零截断，这里等同于整除；`sum_ % 10` 取得当前位。
- 局部哑节点 `dummy` 的生命周期覆盖整个函数，返回其 `next` 所指向的新节点即可。

### Python 代码
```python
# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next
class Solution:
    def addTwoNumbers(self, l1: ListNode | None, l2: ListNode | None) -> ListNode | None:
        p1 = l1
        p2 = l2
        carry = 0
        dummy = ListNode()
        cur = dummy
        while(p1 or p2 or carry):
            val1 = p1.val if p1 else 0
            val2 = p2.val if p2 else 0
            sum_ = val1+val2+carry
            cur.next = ListNode(sum_%10)
            cur = cur.next
            carry = sum_ // 10
            if(p1): p1=p1.next
            if(p2): p2=p2.next

        return dummy.next
```
**Python 知识点：**
- `//` 是向下取整除法；本题 `sum_` 始终非负，因此与 C++ 整数除法结果一致。
- 条件表达式 `p1.val if p1 else 0` 可处理某条链表提前结束的位数。

## 删除链表的倒数第 N 个结点

**题目描述：** 给定单链表头节点 `head` 和有效整数 `n`，删除链表中倒数第 `n` 个节点，并返回删除后的头节点。

**示例：** `head = [1, 2, 3, 4, 5]`，`n = 2`，输出 `[1, 2, 3, 5]`。

**解题思路：**
1. 在头节点前添加哑节点，使删除头节点也能统一处理。
2. 快指针先从哑节点出发前进 `n + 1` 步，再让快慢指针同步前进，直到快指针到达空。
3. 此时慢指针位于待删除节点的前一个节点，跳过待删除节点并返回哑节点的后继。

### C++ 代码
```cpp
/**
 * Definition for singly-linked list.
 * struct ListNode {
 *     int val;
 *     ListNode *next;
 *     ListNode() : val(0), next(nullptr) {}
 *     ListNode(int x) : val(x), next(nullptr) {}
 *     ListNode(int x, ListNode *next) : val(x), next(next) {}
 * };
 */
class Solution {
public:
    ListNode* removeNthFromEnd(ListNode* head, int n) {
        ListNode dummy = ListNode();
        dummy.next = head;
        ListNode *fast=&dummy, *slow=&dummy;//slow是删除节点的上一个
        for(int i=0;i<=n;++i){
            fast = fast->next;
        }
        while(fast){
            fast = fast->next;
            slow = slow->next;
        }
        slow->next = slow->next->next;
        return dummy.next;
    }
};
```
**C++ 知识点：**
- 哑节点让“删除首节点”和删除中间节点使用同一条 `slow->next = slow->next->next` 逻辑。
- `for (int i = 0; i <= n; ++i)` 显式初始化循环变量 `i = 0` 并前进 `n + 1` 步，让慢指针正好停在待删除节点的前驱。

### Python 代码
```python
# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next
class Solution:
    def removeNthFromEnd(self, head: ListNode | None, n: int) -> ListNode | None:
        dummy = ListNode()
        dummy.next = head
        fast = slow = dummy
        for _ in range(n+1):
            fast = fast.next
        while(fast):
            fast = fast.next
            slow = slow.next
        slow.next = slow.next.next
        return dummy.next
```
**Python 知识点：**
- `for _ in range(n + 1)` 中 `_` 表示循环次数有用、每轮值不用；前进 `n + 1` 步是为让慢指针停在删除节点前。
- `dummy.next` 作为返回值能覆盖删除原头节点的情况。

## 两两交换链表中的节点

**题目描述：** 给定单链表头节点 `head`，请每两个相邻节点交换一次，并返回新头节点。只能改变节点指针连接，不能只交换节点值；不足两个节点的一组保持原样。

**示例：** `head = [1, 2, 3, 4]`，输出 `[2, 1, 4, 3]`。

**解题思路：**
1. 使用哑节点和 `prev` 标记上一组的末尾，从 `prev.next` 取得当前组起点。
2. 确认当前组有两个节点，先保存下一组起点，再反转当前两节点，并把反转后的头接回 `prev`。
3. 当前组原头成为组尾，令它作为新的 `prev`，继续处理下一组；不足一组时结束。

### C++ 代码
```cpp
/**
 * Definition for singly-linked list.
 * struct ListNode {
 *     int val;
 *     ListNode *next;
 *     ListNode() : val(0), next(nullptr) {}
 *     ListNode(int x) : val(x), next(nullptr) {}
 *     ListNode(int x, ListNode *next) : val(x), next(next) {}
 * };
 */
class Solution {
public:
    ListNode* swapPairs(ListNode* head) {
        //记录上一组的末尾,找到这一组的末尾,记录下一组开头,反转当前组,接回原链表.进入下一组
        if(head==nullptr || head->next==nullptr) return head;
        ListNode dummy = ListNode();
        dummy.next = head;
        ListNode *prev = &dummy;
        while(1){
            //定位要处理的组,如果不够K个不处理了,直接退出返回就行
            ListNode* start = prev->next;
            ListNode* end = start;
            for(int i=0;i<2-1;++i){
                if(end==nullptr){
                    return dummy.next;
                }
                end = end->next;
            }
            if(end==nullptr) return dummy.next;
            ListNode* nextgroupstart = end->next;
            //组内反转并接回原链表
            ListNode* prev_ = nextgroupstart;
            ListNode* cur = start;
            while(cur!=nextgroupstart){
                ListNode* nxt = cur->next;
                cur->next = prev_;
                prev_ = cur;
                cur = nxt;
            }
            prev->next = end;

            //向后循环
            prev = start;
        }
        return dummy.next;
    }
};
```
**C++ 知识点：**
- `ListNode* prev = &dummy` 取局部哑节点地址；只要函数未返回，该地址就有效。
- 反转小组时把 `prev_` 初始设为下一组起点，可让原组尾自动接回未处理部分。

### Python 代码
```python
# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next
class Solution:
    def getKthNode(self,head,k):
        cur = head
        for _ in range(k-1):
            if(cur==None):
                return None
            cur = cur.next
        return cur

    def reverseLinked(self,start,nextgroupstart):
        prev_ = nextgroupstart
        cur = start
        while(cur is not nextgroupstart):
            nxt = cur.next
            cur.next = prev_
            prev_ = cur
            cur = nxt

    def swapPairs(self, head: ListNode | None) -> ListNode | None:
        if not head or not head.next:return head
        # 节点数>=2,类似两个一组反转链表,需要开始节点,结束节点
        dummy = ListNode()
        dummy.next = head
        prev = dummy
        while(True):
            start = prev.next
            end = self.getKthNode(start,2)
            if(end==None):break
            nextgroupstart = end.next
            self.reverseLinked(start,nextgroupstart)
            prev.next = end
            prev = start
        return dummy.next


```
**Python 知识点：**
- `getKthNode` 与 `reverseLinked` 是实例方法，调用时通过 `self` 传入当前对象。
- `while cur is not nextgroupstart` 用节点身份作为分组终止边界，避免误把值相同的节点当成边界。

## K 个一组翻转链表

**题目描述：** 给定单链表头节点 `head` 和正整数 `k`，每 `k` 个节点为一组进行反转；最后不足 `k` 个节点时保持原顺序。只能修改节点连接，不能修改节点值。

**示例：** `head = [1, 2, 3, 4, 5]`，`k = 2`，输出 `[2, 1, 4, 3, 5]`。

**解题思路：**
1. 用哑节点简化头部处理，定位每组的起点和第 `k` 个节点。
2. 若剩余节点不足 `k` 个，直接结束；否则先保存下一组起点，再将本组反转。
3. 把反转后的组头接到上一组末尾，并将本组原头（现为组尾）作为下一轮的上一组末尾。

### C++ 代码
```cpp
/**
 * Definition for singly-linked list.
 * struct ListNode {
 *     int val;
 *     ListNode *next;
 *     ListNode() : val(0), next(nullptr) {}
 *     ListNode(int x) : val(x), next(nullptr) {}
 *     ListNode(int x, ListNode *next) : val(x), next(next) {}
 * };
 */
class Solution {
public:
    ListNode* reverseKGroup(ListNode* head, int k) {
        //记录上一组的末尾,找到这一组的末尾,记录下一组开头,反转当前组,接回原链表.进入下一组
        if(head==nullptr || head->next==nullptr || k==1) return head;
        ListNode dummy = ListNode();
        dummy.next = head;
        ListNode *prev = &dummy;
        while(1){
            //定位要处理的组,如果不够K个不处理了,直接退出返回就行
            ListNode* start = prev->next;
            ListNode* end = start;
            for(int i=0;i<k-1;++i){
                if(end==nullptr){
                    return dummy.next;
                }
                end = end->next;
            }
            if(end==nullptr) return dummy.next;
            ListNode* nextgroupstart = end->next;
            //组内反转并接回原链表
            ListNode* prev_ = nextgroupstart;
            ListNode* cur = start;
            while(cur!=nextgroupstart){
                ListNode* nxt = cur->next;
                cur->next = prev_;
                prev_ = cur;
                cur = nxt;
            }
            prev->next = end;

            //向后循环
            prev = start;
        }
        return dummy.next;
    }
};
```
**C++ 知识点：**
- `prev_` 从 `nextgroupstart` 开始，反转时每个节点都接到前一个节点，最后一节点会自然连向下一组。
- 原始节点指针只表示节点身份；调整 `next` 不需要复制或交换 `val`。

### Python 代码
```python
# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next
class Solution:
    def getKthNode(self,head,k):
        cur = head
        for _ in range(k-1):
            if(cur==None):
                return None
            cur = cur.next
        return cur

    def reverseLinked(self,start,nextgroupstart):
        prev_ = nextgroupstart
        cur = start
        while(cur is not nextgroupstart):
            nxt = cur.next
            cur.next = prev_
            prev_ = cur
            cur = nxt

    def reverseKGroup(self, head: ListNode | None, k: int) -> ListNode | None:
        if not head or not head.next or k==1:return head
        dummy = ListNode()
        dummy.next = head
        prev = dummy
        while(True):
            start = prev.next
            end = self.getKthNode(start,k)
            if(end==None):break
            nextgroupstart = end.next
            self.reverseLinked(start,nextgroupstart)
            prev.next = end
            prev = start
        return dummy.next
```
**Python 知识点：**
- 用独立的 `getKthNode` 检查一组是否完整，返回 `None` 表示不足 `k` 个节点。
- `is not nextgroupstart` 比较的是对象身份，适合以某个节点引用作为链表区间边界。

## 随机链表的复制

**题目描述：** 链表每个节点包含 `next` 和 `random` 两个指针；`random` 可指向链表任意节点或空。请返回整条链表的深拷贝，新链表节点必须与原节点完全分离，同时保持相同的 `next`、`random` 关系。

**示例：** `[[7, null], [13, 0], [11, 4], [10, 2], [1, 0]]` 中每项为 `[节点值, random 指向的节点下标]`；复制结果的节点值和 `random` 关系应相同，但节点均为新节点。

**解题思路：**
1. 第一趟遍历为每个原节点创建副本，并建立“原节点到副本节点”的映射。
2. 第二趟遍历时，通过映射设置每个副本的 `next` 和 `random`。
3. 空头节点直接返回空；映射后的头节点即深拷贝链表的头。

### C++ 代码
```cpp
/*
// Definition for a Node.
class Node {
public:
    int val;
    Node* next;
    Node* random;
    
    Node(int _val) {
        val = _val;
        next = NULL;
        random = NULL;
    }
};
*/

class Solution {
public:
    Node* copyRandomList(Node* head) {
        //哈希表存放新旧节点的对应关系,先构建节点,再进行连接
        if(head==nullptr)return nullptr;
        Node* cur = head;
        unordered_map<Node*,Node*> um;
        Node* copy;
        while(cur){
            copy = new Node(cur->val);
            um[cur] = copy;
            cur = cur->next;
        }
        cur = head;
        while(cur){
            copy = um[cur];
            copy->next = um[cur->next];
            copy->random = um[cur->random];
            cur = cur->next;
        }
        return um[head];
    }
};
```
**C++ 知识点：**
- `unordered_map<Node*, Node*>` 以节点地址作为键，映射原节点和对应副本；不能用节点值作键，因为值可能重复。
- `um[cur->next]` 在空指针键处也会产生默认的空副本指针；代码依赖空指针映射为空。

### Python 代码
```python
"""
# Definition for a Node.
class Node:
    def __init__(self, x: int, next: 'Node' = None, random: 'Node' = None):
        self.val = int(x)
        self.next = next
        self.random = random
"""

class Solution:
    def copyRandomList(self, head: 'Optional[Node]') -> 'Optional[Node]':
        if head is None: return None
        hashtable = {}
        cur = head
        while cur:
            copy = Node(cur.val)
            hashtable[cur] = copy
            cur = cur.next
        cur = head
        while cur:
            copy = hashtable[cur]
            copy.next = hashtable.get(cur.next)
            copy.random = hashtable.get(cur.random)
            cur = cur.next
        return hashtable[head]
```
**Python 知识点：**
- 默认未重载相等与哈希的自定义节点对象可作为字典键，按对象身份区分不同节点。
- `dict.get(cur.random)` 在目标为空或键缺失时返回 `None`，可直接赋给副本的指针字段。

## 排序链表

**题目描述：** 给定单链表头节点 `head`，请按节点值升序排序并返回新头节点。要求时间复杂度为 O(n log n)，并尽量将额外空间控制在常数级（递归栈除外）。

**示例：** `head = [4, 2, 1, 3]`，输出 `[1, 2, 3, 4]`。

**解题思路：**
1. 使用归并排序：将链表切成小段，对有序链表段进行稳定合并。
2. 主实现采用自底向上的迭代版本：统计长度后，从段长 `1` 开始，每轮合并相邻两段，再将段长加倍。
3. 使用 `split` 断开指定长度的链表段，合并后接到本轮结果尾部，直到段长覆盖整条链表。

### C++ 代码
```cpp
/**
 * Definition for singly-linked list.
 * struct ListNode {
 *     int val;
 *     ListNode *next;
 *     ListNode() : val(0), next(nullptr) {}
 *     ListNode(int x) : val(x), next(nullptr) {}
 *     ListNode(int x, ListNode *next) : val(x), next(next) {}
 * };
 */
class Solution {
public:
    ListNode* merge(ListNode* left, ListNode* right){
        ListNode* p1 = left;
        ListNode* p2 = right;
        ListNode dummy = ListNode();
        ListNode* tail = &dummy;
        while(p1&&p2){
            if(p1->val<=p2->val){
                tail->next = p1;
                p1 = p1->next;
                tail = tail->next;
            }else{
                tail->next = p2;
                p2 = p2->next;
                tail = tail->next;
            }
        }
        tail->next = p1?p1:p2;
        return dummy.next;
    }
    ListNode* split(ListNode* head, int size){
        if(!head)return nullptr;
        ListNode* cur = head;
        //走到这一段的最后一个节点
        for(int i=1;i<size&&cur->next;++i){
            cur = cur->next;
        }
        ListNode* nxt = cur->next;
        cur->next = nullptr;
        return nxt;
    }
    ListNode* sortList1(ListNode* head) {
        if(!head||!head->next)return head;
        ListNode* fast = head;
        ListNode* slow = head;
        while(fast->next&&fast->next->next){//中间靠左
            fast = fast->next->next;
            slow = slow->next;
        }
        ListNode* right = slow->next;
        slow->next = nullptr;
        ListNode* left = sortList(head);
        right = sortList(right);
        return merge(left,right);
    }
    ListNode* sortList(ListNode* head) {
        if(!head||!head->next)return head;
        int n=0;
        ListNode* cur = head;
        while(cur){
            n++;cur=cur->next;
        }
        int size = 1;
        while(size<n){
            //cur是还未处理,left是处理的左半开头,right是处理的右半开头,split是切分指定长度片段,返回下一组的第一个
            cur = head;
            ListNode dummy(0);
            ListNode* tail = &dummy;
            while(cur){
                ListNode* left = cur;
                ListNode* right = split(left,size);
                cur = split(right,size);
                left = merge(left, right);
                tail->next = left;
                while(tail->next){
                    tail = tail->next;
                }
            }
            head = dummy.next;
            size *= 2;
        }
        return head;
    }
};
```
**C++ 知识点：**
- 迭代归并只重连链表指针，不需要为各段复制数组；`size *= 2` 按层扩大待合并区间。
- `sortList1` 是中点切分版本，但它调用 `sortList` 而非递归调用自身；题目提交入口 `sortList` 使用自底向上的迭代归并。

### Python 代码
```python
# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next
class Solution:
    def sortList1(self, head: Optional[ListNode]) -> Optional[ListNode]:
        def merge(left, right):
            '''
            合并左右排好序的部分
            '''
            p1 = left
            p2 = right
            dummy = ListNode()
            cur = dummy
            while p1 and p2:
                if p1.val<=p2.val:
                    cur.next = p1
                    p1 = p1.next
                    cur = cur.next
                else:
                    cur.next = p2
                    p2 = p2.next
                    cur = cur.next
            cur.next = p1 if p1 else p2

            return dummy.next
        '''
        # 递归,栈空间logn,迭代,空间1
        # 前者是找中点,断开,到底之后合并
        # 后者每次合并单元递增,i->2i
        '''

        if head is None or head.next is None: return head
        #找中点断开
        fast = slow = head
        while fast.next and fast.next.next:#中间偏左
            fast = fast.next.next
            slow = slow.next
        right = slow.next
        left = head
        slow.next = None
        #左右排好序
        left = self.sortList(left)
        right = self.sortList(right)

        return merge(left, right)

    def sortList(self, head: Optional[ListNode]) -> Optional[ListNode]:
        '''
        迭代版本,避免递归栈的开销
        首轮前一个和后一个合并,第二轮前两个和后两个合并...
        自底向上
        '''
        def merge(left, right):
            '''
            合并左右排好序的部分
            '''
            p1 = left
            p2 = right
            dummy = ListNode()
            cur = dummy
            while p1 and p2:
                if p1.val<=p2.val:
                    cur.next = p1
                    p1 = p1.next
                    cur = cur.next
                else:
                    cur.next = p2
                    p2 = p2.next
                    cur = cur.next
            cur.next = p1 if p1 else p2

            return dummy.next
        def split(head, size):
            if not head: return head
            cur = head
            size -= 1
            while size and cur.next:
                cur = cur.next
                size -= 1
            nxt = cur.next
            cur.next = None
            return nxt
        
        if not head or not head.next: return head
        n = 0
        cur = head
        while(cur):
            n += 1
            cur = cur.next
        size = 1
        while size<n:
            dummy = ListNode()
            tail = dummy
            cur = head
            while cur:
                left = cur
                right = split(left, size)
                cur = split(right, size)
                left = merge(left,right)
                tail.next = left
                while tail.next:
                    tail = tail.next
            head = dummy.next
            size *= 2
        return head
```
**Python 知识点：**
- 主实现里的 `merge`、`split` 是嵌套函数，可直接访问外层方法局部作用域中的变量。
- `sortList1` 虽按中点拆分，但递归调用的是迭代版 `self.sortList`；提交入口 `sortList` 本身是自底向上的迭代归并。
- 本实现通过断开 `next` 来切分链表段，没有把链表转成列表或使用会复制元素引用的列表切片。

## 合并 K 个升序链表

**题目描述：** 给定由 `k` 条升序单链表组成的列表 `lists`，请将它们合并为一条升序链表并返回头节点。可以复用输入节点。

**示例：** `lists = [[1, 4, 5], [1, 3, 4], [2, 6]]`，输出 `[1, 1, 2, 3, 4, 4, 5, 6]`。

**解题思路：**
1. 把每条非空链表的头节点放入最小堆。
2. 每次取出全局最小节点接到结果尾部，再把该节点在原链表中的后继放入堆。
3. 堆为空时所有节点都已合并；每个节点最多入堆和出堆一次。

### C++ 代码
```cpp
/**
 * Definition for singly-linked list.
 * struct ListNode {
 *     int val;
 *     ListNode *next;
 *     ListNode() : val(0), next(nullptr) {}
 *     ListNode(int x) : val(x), next(nullptr) {}
 *     ListNode(int x, ListNode *next) : val(x), next(next) {}
 * };
 */
class Solution {
public:
    ListNode* mergeKLists(vector<ListNode*>& lists) {
        auto cmp = [](ListNode* a,ListNode* b){return a->val>b->val;};
        priority_queue<ListNode*,vector<ListNode*>,decltype(cmp)> pq;
        ListNode dummy(0);
        for(ListNode* list:lists){
            if(list){
                pq.push(list);
            }
        }

        ListNode* tail = &dummy;
        while(!pq.empty()){
            ListNode* tmp = pq.top();
            tail->next = tmp;
            pq.pop();
            if(tmp->next){
                pq.push(tmp->next);
            }
            tmp->next = nullptr;
            tail = tail->next;
        }
        return dummy.next;
    }
};
```
**C++ 知识点：**
- `priority_queue` 默认是最大堆；比较器返回 `a->val > b->val` 后，堆顶变为值最小的节点。
- `decltype(cmp)` 用 lambda 对象本身的类型作为 `priority_queue` 比较器类型。

### Python 代码
```python
# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next
class Solution:
    def mergeKLists(self, lists: list[ListNode | None]) -> ListNode | None:
        heap = []
        for i,lst in enumerate(lists):
            if lst:
                heapq.heappush(heap,(lst.val,i,lst))
        dummy = ListNode()
        tail = dummy
        while heap:
            _, i, cur = heapq.heappop(heap)
            tail.next = cur
            if cur.next:
                heapq.heappush(heap,(cur.next.val,i,cur.next))
            cur.next = None
            tail = tail.next

        return dummy.next
```
**Python 知识点：**
- `heapq` 是最小堆；元组 `(值, 链表编号, 节点)` 在值相同处用编号打破平局，避免继续比较不可排序的节点对象。
- `enumerate(lists)` 给每条链表稳定的编号，用作堆元组中的次级排序键。

## LRU 缓存

**题目描述：** 设计容量为 `capacity` 的 LRU 缓存，支持 `get(key)` 和 `put(key, value)`。命中 `get` 或写入键后，该键变为最近使用；容量满时新增键应淘汰最久未使用的键。未命中的 `get` 返回 `-1`。

**示例：** 容量为 `2`，执行 `put(1,1)`、`put(2,2)`、`get(1)`、`put(3,3)`、`get(2)`，两次查询结果依次为 `1`、`-1`。

**解题思路：**
1. 用哈希表按键 O(1) 查找节点，用带头尾哨兵的双向链表记录最近使用顺序。
2. 链表头部之后是最近使用项，尾部之前是最久未使用项；访问或更新已有项时先摘下，再移到头部。
3. 插入新项后若超出容量，就移除尾哨兵前的节点，并同步从哈希表删除其键。

### C++ 代码
```cpp
class dNode{
public:
    int key;
    int value;
    dNode* prev;
    dNode* next;
    dNode(int m_key=0, int m_value=0){
        key = m_key;
        value = m_value;
        prev = nullptr;
        next = nullptr;
    }
};

class LRUCache {
public:
    LRUCache(int capacity) {
        cap = capacity;
        head = new dNode();
        tail = new dNode();
        head->next = tail;
        tail->prev = head;
    }
    void remove(dNode* node){
        // 边界条件由外界控制,保证node一定是head和tail中间的节点
        node->prev->next = node->next;
        node->next->prev = node->prev;
    }
    void add_to_head(dNode* node){
        node->next = head->next;
        node->prev = head;
        head->next->prev = node;
        head->next = node;
    }
    int get(int key) {
        if(!um.contains(key)) return -1;
        dNode* node = um[key];
        remove(node);
        add_to_head(node);
        return node->value;
    }
    
    void put(int key, int value) {
        if(um.contains(key)){
            dNode* node = um[key];
            node->value = value;
            remove(node);
            add_to_head(node);
        }else{
            dNode* tmp = new dNode(key,value);
            add_to_head(tmp);
            um[key]=tmp;
            if(um.size()>cap){
                dNode* old = tail->prev;
                remove(old);
                um.erase(old->key);
                delete old;
            }
        }
    }
private:
    unordered_map<int, dNode*> um;
    int cap;
    dNode* head;
    dNode* tail;
};

/**
 * Your LRUCache object will be instantiated and called as such:
 * LRUCache* obj = new LRUCache(capacity);
 * int param_1 = obj->get(key);
 * obj->put(key,value);
 */
```
**C++ 知识点：**
- `unordered_map::contains` 需要 C++20；`um[key]` 用于已确认存在的键，再取得节点指针。
- 双向链表节点用裸指针手动连接；淘汰节点时同时从哈希表删除并 `delete`，避免该节点泄漏。

### Python 代码
```python
class dNode:
    def __init__(self, key=0, value=0):
        self.key = key
        self.value = value
        self.prev = None
        self.next = None

class LRUCache:

    def __init__(self, capacity: int):
        self.cap = capacity
        self.hashtable = {}
        self.head = dNode()
        self.tail = dNode()
        self.head.next = self.tail
        self.tail.prev = self.head
    
    def remove(self, node):
        # 外部控制node为head,tail之间的节点
        node.prev.next = node.next
        node.next.prev = node.prev
    
    def add_to_head(self, node):
        node.next = self.head.next
        node.prev = self.head
        self.head.next.prev = node
        self.head.next = node

    def get(self, key: int) -> int:
        if key in self.hashtable:
            node = self.hashtable[key]
            self.remove(node)
            self.add_to_head(node)
            return node.value
        return -1

    def put(self, key: int, value: int) -> None:
        if key in self.hashtable:
            node = self.hashtable[key]
            node.value = value
            self.remove(node)
            self.add_to_head(node)
        else:
            node = dNode(key, value)
            self.hashtable[key] = node
            self.add_to_head(node)
            if len(self.hashtable)>self.cap:
                old = self.tail.prev
                self.remove(old)
                self.hashtable.pop(old.key)



# Your LRUCache object will be instantiated and called as such:
# obj = LRUCache(capacity)
# param_1 = obj.get(key)
# obj.put(key,value)
```
**Python 知识点：**
- 字典把键映射到节点对象，双向链表负责顺序；两种结构保存的是同一批节点引用。
- `self.cap`、`self.hashtable` 等实例属性由 `self` 显式访问，辅助方法也通过 `self.remove(...)` 调用。

## 二叉树的中序遍历

**题目描述：** 给定二叉树根节点 `root`，请按左子树、根节点、右子树的顺序进行中序遍历，并返回访问到的节点值列表。

**示例：** 层序数组表示 `root = [1, null, 2, 3]`，输出 `[1, 3, 2]`。

**解题思路：**
1. 用栈模拟递归：沿左孩子一路入栈，直到当前节点为空。
2. 弹出栈顶节点并记录其值，再转向该节点的右子树。
3. 当当前节点为空且栈也为空时，遍历结束；Python 代码同时提供递归和迭代版本。

### C++ 代码
```cpp
/**
 * Definition for a binary tree node.
 * struct TreeNode {
 *     int val;
 *     TreeNode *left;
 *     TreeNode *right;
 *     TreeNode() : val(0), left(nullptr), right(nullptr) {}
 *     TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
 *     TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {}
 * };
 */
class Solution {
public:
    vector<int> inorderTraversal(TreeNode* root) {
        //递归比较简单,这里用迭代
        stack<TreeNode*> st;
        TreeNode* cur = root;
        vector<int> ans;
        while(cur || !st.empty()){
            while(cur){
                st.push(cur);
                cur = cur->left;
            }

            TreeNode* node = st.top();
            ans.push_back(node->val);
            st.pop();

            cur = node->right;
        }
        return ans;
    }
};
```
**C++ 知识点：**
- `stack<TreeNode*>` 保存尚未访问的祖先节点；`top()` 读取栈顶，`pop()` 才真正移除它。
- 迭代版本不依赖系统递归栈，适合树高较大的输入。

### Python 代码
```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class Solution:
    def inorderTraversal1(self, root: TreeNode | None) -> list[int]:
        def inorder(root):
            if not root: return 
            inorder(root.left)
            ans.append(root.val)
            inorder(root.right)
        ans = []
        inorder(root)
        return ans

    def inorderTraversal(self, root: TreeNode | None) -> list[int]:
        if not root: return []
        cur = root
        st = []
        ans = []
        while cur or st:
            while cur:
                st.append(cur)
                cur = cur.left
            
            node = st[-1]
            ans.append(node.val)
            st.pop()

            cur = node.right

        return ans
```
**Python 知识点：**
- Python 列表可作为栈：`append()` 入栈，读取 `st[-1]` 后用 `pop()` 移除栈顶。
- 代码中的 `inorderTraversal1` 是递归版本，主方法 `inorderTraversal` 使用显式列表栈。

## 二叉树的最大深度

**题目描述：** 给定二叉树根节点 `root`，返回从根节点到最远叶节点所经过的节点数。空树的最大深度为 `0`。

**示例：** `root = [3, 9, 20, null, null, 15, 7]`，输出 `3`。

**解题思路：**
1. 空节点深度为 `0`。
2. 递归求左子树和右子树的最大深度。
3. 当前节点的深度为两侧较大值加 `1`。

### C++ 代码
```cpp
/**
 * Definition for a binary tree node.
 * struct TreeNode {
 *     int val;
 *     TreeNode *left;
 *     TreeNode *right;
 *     TreeNode() : val(0), left(nullptr), right(nullptr) {}
 *     TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
 *     TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {}
 * };
 */
class Solution {
public:
    int maxDepth(TreeNode* root) {
        if(root==nullptr) return 0;
        return std::max(maxDepth(root->left),maxDepth(root->right))+1;
    }
};
```
**C++ 知识点：**
- `root == nullptr` 是递归基，必须在访问 `root->left` 和 `root->right` 前处理。
- `std::max` 比较两个子树深度；独立运行时需包含 `<algorithm>`。

### Python 代码
```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class Solution:
    def maxDepth(self, root: TreeNode | None) -> int:
        if not root: return 0
        return max(self.maxDepth(root.left),self.maxDepth(root.right))+1
```
**Python 知识点：**
- 递归调用同一个实例方法时写 `self.maxDepth(...)`，`self` 不会自动出现在显式参数列表里。
- 内置 `max(left, right)` 可直接比较两个整数深度。

## 翻转二叉树

**题目描述：** 给定二叉树根节点 `root`，交换每个节点的左右子树，返回翻转后的根节点。空树仍返回空。

**示例：** `root = [4, 2, 7, 1, 3, 6, 9]`，输出 `[4, 7, 2, 9, 6, 3, 1]`。

**解题思路：**
1. 空节点直接返回。
2. 递归翻转左右子树。
3. 将翻转后的右子树接到左侧、翻转后的左子树接到右侧，再返回当前节点。

### C++ 代码
```cpp
/**
 * Definition for a binary tree node.
 * struct TreeNode {
 *     int val;
 *     TreeNode *left;
 *     TreeNode *right;
 *     TreeNode() : val(0), left(nullptr), right(nullptr) {}
 *     TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
 *     TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {}
 * };
 */
class Solution {
public:
    TreeNode* invertTree(TreeNode* root) {
        if(root==nullptr) return nullptr;
        TreeNode* left = invertTree(root->left);
        TreeNode* right = invertTree(root->right);
        root->left = right;root->right = left;
        return root;
    }
};
```
**C++ 知识点：**
- 递归函数返回 `TreeNode*`，保留的是原有节点指针；此题通过交换链接原地改树，不需新建节点。
- 先保存递归返回的左右指针，再重新赋给 `root->left`、`root->right`，避免覆盖尚未保存的子树。

### Python 代码
```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class Solution:
    def invertTree(self, root: Optional[TreeNode]) -> Optional[TreeNode]:
        if not root: return None
        left = self.invertTree(root.left)
        right = self.invertTree(root.right)
        root.left = right
        root.right = left
        return root
```
**Python 知识点：**
- Python 变量 `left`、`right` 保存子树根对象的引用；给节点字段赋值会原地改变树结构。
- 遇到空树返回 `None`，与 `Optional[TreeNode]` 类型相对应。

## 对称二叉树

**题目描述：** 给定二叉树根节点 `root`，判断这棵树是否沿根节点中心轴镜像对称。两侧对应节点的值和空缺位置都必须镜像匹配。

**示例：** `root = [1, 2, 2, 3, 4, 4, 3]`，输出 `true`。

**解题思路：**
1. 从根的左、右子树开始成对比较。
2. 一对节点都为空时匹配；仅一侧为空或节点值不同则不匹配。
3. 递归或成对入队比较外侧（左对右）和内侧（右对左）的子节点。空根节点应直接判为对称。

### C++ 代码
```cpp
/**
 * Definition for a binary tree node.
 * struct TreeNode {
 *     int val;
 *     TreeNode *left;
 *     TreeNode *right;
 *     TreeNode() : val(0), left(nullptr), right(nullptr) {}
 *     TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
 *     TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {}
 * };
 */
class Solution {
public:
    bool isMirror(TreeNode* node1, TreeNode* node2){
        if(node1==nullptr && node2==nullptr){
            return true;
        }
        if(node1==nullptr || node2==nullptr){
            return false;
        }
        if(node1->val!=node2->val){
            return false;
        }
        return isMirror(node1->left,node2->right) && isMirror(node1->right,node2->left);
    }

    bool isSymmetric1(TreeNode* root) {
        if(!root) return true;
        return isMirror(root->left,root->right);
    }

    bool isSymmetric(TreeNode* root) {
        if(!root) return true;
        queue<pair<TreeNode*,TreeNode*>> q;
        q.push({root->left,root->right});
        while(!q.empty()){
            TreeNode* node1 = q.front().first;
            TreeNode* node2 = q.front().second;
            q.pop();
            if(node1==nullptr && node2==nullptr){
                continue;
            }
            if(node1==nullptr || node2==nullptr){
                return false;
            }
            if(node1->val!=node2->val){
                return false;
            }
            q.push({node1->left,node2->right});
            q.push({node1->right,node2->left});
        }
        return true;
    }
};
```
**C++ 知识点：**
- 队列中可以保存空节点指针，用来区分两侧形状；必须先判空，再访问 `node->val`。
- 入口先检查 `if (!root) return true;`，避免空树调用时直接解引用 `root->left`。

### Python 代码
```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class Solution:
    def isSymmetric1(self, root: TreeNode | None) -> bool:
        if not root:
            return True
        q = deque()
        q.append((root.left, root.right))
        while q:
            node1, node2 = q.popleft()
            if not node1 and not node2:
                continue
            if not node1 or not node2:
                return False
            if node1.val != node2.val:
                return False
            q.append((node1.left,node2.right))
            q.append((node1.right,node2.left))
        return True
    
    def isSymmetric(self, root: TreeNode | None) -> bool:
        if not root:
            return True
        def isMirror(node1, node2):
            if not node1 and not node2:
                return True
            if not node1 or not node2:
                return False
            if node1.val != node2.val:
                return False
            return isMirror(node1.left,node2.right) and isMirror(node1.right,node2.left)
        return isMirror(root.left, root.right)
```
**Python 知识点：**
- 队列中的 `(node1, node2)` 元组可同时保存两个待比较引用；`deque.popleft()` 按广度优先取出。
- 递归与迭代入口都先判断 `if not root: return True`，保证空树输入不会访问 `None.left`。

## 二叉树的直径

**题目描述：** 给定二叉树根节点 `root`，返回树中任意两个节点之间最长简单路径的边数。路径不要求经过根节点；空树或单节点树的直径为 `0`。

**示例：** `root = [1, 2, 3, 4, 5]`，输出 `3`，最长路径为 `4 → 2 → 1 → 3`。

**解题思路：**
1. 后序递归求每个节点左右子树的高度，空树高度为 `0`。
2. 经过当前节点的路径长度是左高度加右高度，用它更新全局最大直径。
3. 向父节点只返回较高一侧的高度加一；路径长度按边数计，因此不额外加当前节点。

### C++ 代码
```cpp
/**
 * Definition for a binary tree node.
 * struct TreeNode {
 *     int val;
 *     TreeNode *left;
 *     TreeNode *right;
 *     TreeNode() : val(0), left(nullptr), right(nullptr) {}
 *     TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
 *     TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {}
 * };
 */
class Solution {
public:
    int ans;
    int depth(TreeNode* root){
        if(root==nullptr) return 0;
        int left = depth(root->left);
        int right = depth(root->right);
        ans = std::max(left+right,ans);
        return std::max(left,right)+1;
    }
    int diameterOfBinaryTree(TreeNode* root) {
        ans = 0;
        depth(root);
        return ans;
    }
};
```
**C++ 知识点：**
- 类成员 `ans` 在 `diameterOfBinaryTree` 每次调用时重置，避免同一个 `Solution` 对象多次调用时残留旧答案。
- 递归先得到左右高度，再以 `left + right` 更新经过当前节点的边数。

### Python 代码
```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class Solution:
    def diameterOfBinaryTree(self, root: Optional[TreeNode]) -> int:
        def depth(root):
            nonlocal ans
            if not root:
                return 0
            left = depth(root.left)
            right = depth(root.right)
            ans = max(ans,left+right)
            return max(left,right)+1
        ans = 0
        depth(root)
        return ans
```
**Python 知识点：**
- 嵌套函数要更新外层局部变量 `ans`，需声明 `nonlocal ans`；否则赋值会创建新的局部变量。
- 空节点高度返回 `0`，因此叶节点的左右高度和为 `0`，直径按边数计算正确。

## 二叉树的层序遍历

**题目描述：** 给定二叉树根节点 `root`，按从上到下、每层从左到右的顺序遍历，并将每一层的节点值分别放入一个列表返回。

**示例：** `root = [3, 9, 20, null, null, 15, 7]`，输出 `[[3], [9, 20], [15, 7]]`。

**解题思路：**
1. 把根节点放入先进先出队列。
2. 每轮开始时记录当前队列长度，该长度就是这一层的节点数。
3. 只处理这一批节点并把非空子节点追加到队尾，再将当前层结果加入答案。

### C++ 代码
```cpp
/**
 * Definition for a binary tree node.
 * struct TreeNode {
 *     int val;
 *     TreeNode *left;
 *     TreeNode *right;
 *     TreeNode() : val(0), left(nullptr), right(nullptr) {}
 *     TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
 *     TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {}
 * };
 */
class Solution {
public:
    vector<vector<int>> levelOrder(TreeNode* root) {
        vector<vector<int>> ans;
        if(!root) return ans;
        queue<TreeNode*> qu;
        qu.push(root);
        while(!qu.empty()){
            vector<int> level;
            int level_size = qu.size();
            for(int i=0;i<level_size;++i){
                TreeNode* node = qu.front();
                qu.pop();
                level.push_back(node->val);
                if(node->left) qu.push(node->left);
                if(node->right) qu.push(node->right);
            }
            ans.push_back(level);
        }
        return ans;
    }
};
```
**C++ 知识点：**
- 先保存 `level_size = qu.size()`，避免处理本层时新入队的下一层节点也被本轮取出。
- `queue` 是先进先出容器，使用 `front()` 读取队首、`pop()` 移除队首。

### Python 代码
```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class Solution:
    def levelOrder(self, root: TreeNode | None) -> list[list[int]]:
        ans = []
        if not root: return ans
        qu = deque()
        qu.append(root)
        while qu:
            level = []
            size = len(qu)
            for _ in range(size):
                node = qu.popleft()
                level.append(node.val)
                if node.left: qu.append(node.left)
                if node.right: qu.append(node.right)
            ans.append(level)
        return ans
```
**Python 知识点：**
- `deque.popleft()` 可在 O(1) 时间从队首出队；`list.pop(0)` 则需要移动后续元素。
- 先保存 `size = len(qu)` 再循环，确保每次只处理一层。

## 将有序数组转换为二叉搜索树

**题目描述：** 给定严格递增整数数组 `nums`，请构造一棵高度平衡的二叉搜索树并返回根节点。高度平衡指每个节点左右子树高度差不超过 `1`。

**示例：** `nums = [-10, -3, 0, 5, 9]`，可返回层序数组 `[0, -3, 9, -10, null, 5]` 所表示的树。

**解题思路：**
1. 对当前有序区间选择中间元素作为根节点。
2. 递归用中点左侧区间构造左子树，用右侧区间构造右子树。
3. 区间为空时返回空节点；每次取中点可使两侧规模尽量接近。

### C++ 代码
```cpp
/**
 * Definition for a binary tree node.
 * struct TreeNode {
 *     int val;
 *     TreeNode *left;
 *     TreeNode *right;
 *     TreeNode() : val(0), left(nullptr), right(nullptr) {}
 *     TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
 *     TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {}
 * };
 */
class Solution {
public:
    TreeNode* sortedArrayToBST(const vector<int>& nums) {
        auto dfs = [&](auto&& self, int l, int r) -> TreeNode*{
            if(l>r) return nullptr;
            int mid = (l+r)/2;
            TreeNode* node = new TreeNode(nums[mid]);
            node->left = self(self, l, mid-1);
            node->right = self(self, mid+1, r);
            return node;
        };
        return dfs(dfs, 0, nums.size()-1);
    }
};
```
**C++ 知识点：**
- C++ 递归 lambda 通过通用参数 `self` 显式传递自身：`dfs(dfs, ...)`，这是 lambda 递归的一种常见写法。
- 使用左右下标而非复制子数组，递归额外开销主要是树高对应的调用栈。

### Python 代码
```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class Solution:
    def sortedArrayToBST(self, nums: list[int]) -> TreeNode | None:
        if not nums: return None
        n = len(nums)
        mid = n//2
        node = TreeNode(nums[mid])
        node.left = self.sortedArrayToBST(nums[:mid])
        node.right = self.sortedArrayToBST(nums[mid+1:])
        return node
```
**Python 知识点：**
- `nums[:mid]` 和 `nums[mid + 1:]` 会各自创建新列表；代码简洁，但所有递归切片会产生额外复制开销。
- `n // 2` 取整数中点，空列表作为递归基返回 `None`。

## 验证二叉搜索树

**题目描述：** 给定二叉树根节点 `root`，判断它是否为有效二叉搜索树。每个节点左子树中的所有值都必须严格小于该节点，右子树中的所有值都必须严格大于该节点；重复值不合法。

**示例：** `root = [2, 1, 3]`，输出 `true`。

**解题思路：**
1. 利用二叉搜索树的中序遍历结果必须严格递增这一性质。
2. 迭代执行中序遍历，并保存刚访问过的前一个节点。
3. 若当前值小于或等于前一个值则返回 `false`；遍历完成说明整序列严格递增。

### C++ 代码
```cpp
/**
 * Definition for a binary tree node.
 * struct TreeNode {
 *     int val;
 *     TreeNode *left;
 *     TreeNode *right;
 *     TreeNode() : val(0), left(nullptr), right(nullptr) {}
 *     TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
 *     TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {}
 * };
 */
class Solution {
public:
    bool isValidBST(TreeNode* root) {
        if(!root) return true;
        stack<TreeNode*> st;
        TreeNode* cur = root;
        TreeNode* pre = nullptr;
        while(cur || !st.empty()){
            while(cur){
                st.push(cur);
                cur = cur->left;
            }

            TreeNode* node = st.top();
            st.pop();
            if(pre!=nullptr&&node->val<=pre->val) return false;

            pre = node;
            cur = node->right;
        }
        return true;
    }
};
```
**C++ 知识点：**
- 只检查节点与直接左右孩子是不够的；中序遍历的前驱比较能验证整棵子树的约束。
- 条件使用 `node->val <= pre->val`，因此重复值会被拒绝。

### Python 代码
```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class Solution:
    def isValidBST(self, root: TreeNode | None) -> bool:
        st = []
        cur = root
        pre = None
        while cur or st:
            while cur:
                st.append(cur)
                cur = cur.left
            node = st[-1]
            st.pop()
            if pre and pre.val>=node.val: return False

            pre = node
            cur = node.right
        return True
```
**Python 知识点：**
- `pre` 保存的是前一个节点对象；写成 `pre is not None` 比依赖对象真假更明确。
- 节点对象默认都为真，因此当前 `if pre` 可用，但它表达的是空值判断而非节点值判断。

## 二叉搜索树中第 K 小的元素

**题目描述：** 给定二叉搜索树根节点 `root` 和合法整数 `k`，返回树中按从小到大排序后的第 `k` 个节点值。

**示例：** `root = [3, 1, 4, null, 2]`，`k = 1`，输出 `1`。

**解题思路：**
1. 按中序顺序遍历二叉搜索树；访问顺序正好是节点值递增顺序。
2. 每访问一个节点就减少剩余名次（或增加已访问数）。
3. 第 `k` 个节点即为答案，可立即返回，无需遍历余下节点。

### C++ 代码
```cpp
/**
 * Definition for a binary tree node.
 * struct TreeNode {
 *     int val;
 *     TreeNode *left;
 *     TreeNode *right;
 *     TreeNode() : val(0), left(nullptr), right(nullptr) {}
 *     TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
 *     TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {}
 * };
 */
class Solution {
public:
    int kthSmallest(TreeNode* root, int k) {
        stack<TreeNode*> st;
        TreeNode* cur = root;
        while(cur || !st.empty()){
            while(cur){
                st.push(cur);
                cur = cur->left;
            }
            TreeNode* node = st.top();
            st.pop();
            k--;
            if(k==0) return node->val;
            cur = node->right;
        }
        return 0;
    }
};
```
**C++ 知识点：**
- 迭代中序遍历在弹出节点时才计数；栈里的节点尚未按访问顺序输出。
- 题目保证 `k` 合法，因此函数末尾的兜底返回不会被执行。

### Python 代码
```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class Solution:
    def kthSmallest(self, root: Optional[TreeNode], k: int) -> int:
        st = []
        cur_k = 0
        cur = root
        while cur or st:
            while cur:
                st.append(cur)
                cur = cur.left
            node = st[-1]
            st.pop()
            cur_k += 1
            if k==cur_k: return node.val

            cur = node.right
```
**Python 知识点：**
- `cur_k` 从 `0` 开始并在访问节点后加一，和题目从 `1` 开始计数的定义对应。
- `return` 可在找到第 `k` 个节点时提前结束遍历。

## 二叉树的右视图

**题目描述：** 给定二叉树根节点 `root`，从树的右侧观察时，每一层只能看到最右边的节点。请按从上到下的顺序返回这些可见节点的值。

**示例：** `root = [1, 2, 3, null, 5, null, 4]`，输出 `[1, 3, 4]`。

**解题思路：**
1. 按层序遍历逐层处理节点。
2. 每层开始时记录当前队列长度，只遍历这批节点。
3. 本层最后出队的节点就是右视图可见节点，将它的值加入结果。

### C++ 代码
```cpp
/**
 * Definition for a binary tree node.
 * struct TreeNode {
 *     int val;
 *     TreeNode *left;
 *     TreeNode *right;
 *     TreeNode() : val(0), left(nullptr), right(nullptr) {}
 *     TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
 *     TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {}
 * };
 */
class Solution {
public:
    vector<int> rightSideView(TreeNode* root) {
         vector<int> ans;
         if(!root) return ans;
         queue<TreeNode*> qu;
         TreeNode* cur = root;
         qu.push(cur);
         while(!qu.empty()){
            int size = qu.size();
            for(int i=1;i<=size;++i){
                TreeNode* node = qu.front();
                qu.pop();
                if(node->left) qu.push(node->left);
                if(node->right) qu.push(node->right);
                if(i==size){
                    ans.push_back(node->val);
                }
            }
         }
         return ans;
    }
};
```
**C++ 知识点：**
- 本层下标从 `1` 到 `size`，因此最后一个节点满足 `i == size`。
- 每层处理前缓存队列长度，避免新加入的孩子被计入当前层。

### Python 代码
```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class Solution:
    def rightSideView(self, root: Optional[TreeNode]) -> List[int]:
        ans = []
        qu = deque()
        if not root: return ans
        cur = root
        qu.append(cur)
        while qu:
            size = len(qu)
            for i in range(size):
                node = qu.popleft()
                if node.left: qu.append(node.left)
                if node.right: qu.append(node.right)
                if i==size-1: ans.append(node.val)
        return ans
```
**Python 知识点：**
- `range(size)` 产生 `0` 到 `size - 1`，所以最后一个下标是 `size - 1`。
- 通过 `deque.popleft()` 保持真正的 FIFO 层序；右视图不意味着要丢弃左孩子。

## 二叉树展开为链表

**题目描述：** 给定二叉树根节点 `root`，请原地将树展开为与前序遍历顺序一致的单链表。展开后所有左指针必须为空，右指针连接下一个节点。

**示例：** `root = [1, 2, 5, 3, 4, null, 6]`，展开后的右指针链为 `1 → 2 → 3 → 4 → 5 → 6`。

**解题思路：**
1. 用栈模拟前序遍历；由于栈后进先出，先压右子树，再压左子树。
2. 每次弹出一个节点，将其左指针设为空，并接到已处理链表尾部的右侧。
3. 沿处理顺序推进尾指针，最终所有节点按根、左、右顺序串接。

### C++ 代码
```cpp
/**
 * Definition for a binary tree node.
 * struct TreeNode {
 *     int val;
 *     TreeNode *left;
 *     TreeNode *right;
 *     TreeNode() : val(0), left(nullptr), right(nullptr) {}
 *     TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
 *     TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {}
 * };
 */
class Solution {
public:
    void flatten(TreeNode* root) {
        if(!root) return;
        stack<TreeNode*> st;
        TreeNode dummy(0);
        TreeNode* tail = &dummy;
        TreeNode* cur = root;
        st.push(cur);
        while(!st.empty()){
            TreeNode* node = st.top();
            st.pop();
            if(node->right) st.push(node->right);
            if(node->left) st.push(node->left);
            node->left = nullptr;
            tail->right = node;
            tail = tail->right;
        }
    }
};
```
**C++ 知识点：**
- 节点入栈前先保存并压入原有右、左子树，之后才能覆盖节点的 `right` 链接。
- `TreeNode dummy` 是局部哑节点；结果仍由原树节点组成，函数无需返回哑节点。

### Python 代码
```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class Solution:
    def flatten(self, root: TreeNode | None) -> None:
        st = []
        if not root: return 
        cur = root
        st.append(cur)
        dummy = TreeNode()
        tail = dummy
        while st:
            node = st[-1]
            st.pop()
            if node.right: st.append(node.right)
            if node.left: st.append(node.left)
            tail.right = node
            node.left = None
            tail = tail.right
        

```
**Python 知识点：**
- Python 列表可作栈，`append` 入栈、`pop` 取出末尾；先压右后压左才能先访问左子树。
- 函数按题目要求原地修改并返回 `None`，不是构造一份新树。

## 从前序与中序遍历序列构造二叉树

**题目描述：** 给定两个不含重复值的整数数组 `preorder` 和 `inorder`，分别表示同一棵二叉树的前序与中序遍历。请据此重建并返回该二叉树。

**示例：** `preorder = [3, 9, 20, 15, 7]`，`inorder = [9, 3, 15, 20, 7]`，构造出的树为 `[3, 9, 20, null, null, 15, 7]`。

**解题思路：**
1. 前序区间的第一个值是当前根；用哈希表查出该值在中序区间中的位置。
2. 中序根位置左侧的元素数就是左子树大小，可据此划分前序和中序的左右子区间。
3. 递归构造左右子树；任一区间为空时返回空节点。

### C++ 代码
```cpp
/**
 * Definition for a binary tree node.
 * struct TreeNode {
 *     int val;
 *     TreeNode *left;
 *     TreeNode *right;
 *     TreeNode() : val(0), left(nullptr), right(nullptr) {}
 *     TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
 *     TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {}
 * };
 */
class Solution {
public:
    TreeNode* buildTree(vector<int>& preorder, vector<int>& inorder) {
        unordered_map<int,int> inorder_map;
        int n = inorder.size();
        for(int i=0;i<n;++i){
            inorder_map[inorder[i]]=i;
        }
        auto build = [&](auto&& self,int pl,int pr,int il,int ir)-> TreeNode*{
            if(pl>pr || il>ir) return nullptr;
            int val = preorder[pl];
            TreeNode* node = new TreeNode(val);
            int root_index = inorder_map[val];
            int left_size = root_index-il;
            node->left = self(self,pl+1,pl+left_size,il,root_index-1);
            node->right = self(self,pl+left_size+1,pr,root_index+1,ir);
            return node;
        };
        return build(build,0,n-1,0,n-1);
    }
};
```
**C++ 知识点：**
- `unordered_map<int, int>` 预存中序值到下标的映射，使查找根位置平均 O(1)。
- 递归 lambda 用 `self(self, ...)` 调用自身；传区间边界避免递归中复制子向量。

### Python 代码
```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class Solution:
    def buildTree(self, preorder: list[int], inorder: list[int]) -> TreeNode | None:
        inorder_map = {val:i for i,val in enumerate(inorder)}
        def build(pl,pr,il,ir):
            if pl>pr or il>ir: return None
            val = preorder[pl]
            node = TreeNode(val)
            m = inorder_map[val]
            left_size = m-il
            node.left = build(pl+1,pl+left_size,il,m-1)
            node.right = build(pl+left_size+1,pr,m+1,ir)
            return node
        return build(0,len(preorder)-1,0,len(inorder)-1)
            
            
            
```
**Python 知识点：**
- 字典推导式 `{val: i for i, val in enumerate(inorder)}` 一次建立值到下标的映射。
- 递归函数通过闭包读取 `preorder` 和 `inorder_map`，只传递区间边界。

## 路径总和 III

**题目描述：** 给定二叉树根节点 `root` 和整数 `targetSum`，统计节点值之和等于目标值的向下路径数量。路径可从任意节点开始和结束，但只能沿父节点到子节点方向前进。

**示例：** `root = [10, 5, -3, 3, 2, null, 11, 3, -2, null, 1]`，`targetSum = 8`，输出 `3`。

**解题思路：**
1. DFS 时维护从根到当前节点的前缀和 `s`；若路径和为目标值，之前的前缀和应为 `s - targetSum`。
2. 哈希表记录当前递归路径上各前缀和出现的次数，先查询答案，再登记当前前缀和。
3. 递归完左右子树后撤销当前前缀和计数，确保兄弟分支不会互相影响；初始前缀和 `0` 记一次。

### C++ 代码
```cpp
/**
 * Definition for a binary tree node.
 * struct TreeNode {
 *     int val;
 *     TreeNode *left;
 *     TreeNode *right;
 *     TreeNode() : val(0), left(nullptr), right(nullptr) {}
 *     TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
 *     TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {}
 * };
 */
class Solution {
public:
    int pathSum(TreeNode* root, int targetSum) {
        unordered_map<long long,int> um;
        um[0]=1;
        auto dfs = [&](auto&& self,TreeNode* node, long long s)->int{
            if(!node) return 0;
            s += node->val;
            int ans = um[s-targetSum];
            um[s]++;
            ans += self(self,node->left,s) + self(self,node->right,s);
            um[s]--;
            return ans;
        };
        return dfs(dfs,root,0);
    }
};
```
**C++ 知识点：**
- `um[s - targetSum]` 对不存在的前缀和会通过 `operator[]` 插入默认计数 `0`；`um[0] = 1` 用来覆盖从根开始的路径。
- 递归返回前执行 `um[s]--` 是回溯：映射必须只描述当前根到节点的路径。

### Python 代码
```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class Solution:
    def pathSum(self, root: Optional[TreeNode], targetSum: int) -> int:
        prefix = {0:1}
        def dfs(node, s):
            if not node: return 0
            s += node.val
            ans = prefix.get(s-targetSum,0)
            prefix[s] = prefix.get(s,0) + 1
            ans += dfs(node.left,s) + dfs(node.right,s)
            prefix[s] -= 1
            return ans
        return dfs(root,0)

```
**Python 知识点：**
- `dict.get(key, 0)` 读取缺失前缀和时返回零，不会添加无关键。
- 嵌套 `dfs` 闭包可直接修改可变字典 `prefix`；修改字典内容不需要 `nonlocal`。

## 二叉树的最近公共祖先

**题目描述：** 给定二叉树根节点 `root` 和树中两个不同节点 `p`、`q`，返回它们最近公共祖先节点。最近公共祖先是同时以二者为后代（节点自身也可算后代）的最深节点；题目保证二者都存在。

**示例：** `root = [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4]`，`p = 5`，`q = 1`，输出值为 `3` 的节点。

**解题思路：**
1. 递归遇到空节点、`p` 或 `q` 时直接返回该节点。
2. 分别在左右子树查找；若左右递归都返回非空节点，当前根就是最近公共祖先。
3. 若只有一侧返回非空结果，就把该结果向上传递。

### C++ 代码
```cpp
/**
 * Definition for a binary tree node.
 * struct TreeNode {
 *     int val;
 *     TreeNode *left;
 *     TreeNode *right;
 *     TreeNode(int x) : val(x), left(NULL), right(NULL) {}
 * };
 */
class Solution {
public:
    TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
        if(!root || root==p || root==q) return root;
        TreeNode* left = lowestCommonAncestor(root->left,p,q);
        TreeNode* right = lowestCommonAncestor(root->right,p,q);
        if(left&&right) return root;
        return left?left:right;
    }
};
```
**C++ 知识点：**
- `root == p` 比较的是节点指针地址，题目给出的 `p`、`q` 本身是树中的节点引用。
- 返回 `left ? left : right` 可向上传递找到的目标节点或祖先，不需要额外标记。

### Python 代码
```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, x):
#         self.val = x
#         self.left = None
#         self.right = None

class Solution:
    def lowestCommonAncestor(self, root: 'TreeNode', p: 'TreeNode', q: 'TreeNode') -> 'TreeNode':
        if not root or root==p or root==q: return root

        left = self.lowestCommonAncestor(root.left,p,q)
        right = self.lowestCommonAncestor(root.right,p,q)

        if left and right: return root
        return left or right
```
**Python 知识点：**
- 普通 `TreeNode` 对象没有自定义相等方法时，`==` 默认按对象身份比较；`is` 更直接表达“同一节点”。
- `left or right` 可返回两侧中存在的节点对象，因为树节点对象默认是真值。

## 二叉树中的最大路径和

**题目描述：** 给定非空二叉树根节点 `root`，返回任意非空路径的最大节点值之和。路径沿父子边连接，可以从任意节点开始、在任意节点结束，但不能重复经过节点。

**示例：** `root = [-10, 9, 20, null, null, 15, 7]`，输出 `42`，对应路径 `15 → 20 → 7`。

**解题思路：**
1. 后序递归计算一个节点向下延伸时可提供给父节点的最大收益。
2. 负收益分支不参与路径，左右收益分别截断到至少 `0`。
3. 经过当前节点并连接左右两侧的路径用于更新全局答案；向父节点只能返回当前值加较大的一侧收益。

### C++ 代码
```cpp
/**
 * Definition for a binary tree node.
 * struct TreeNode {
 *     int val;
 *     TreeNode *left;
 *     TreeNode *right;
 *     TreeNode() : val(0), left(nullptr), right(nullptr) {}
 *     TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
 *     TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {}
 * };
 */
class Solution {
public:
    int maxPathSum(TreeNode* root) {
        int ans = INT_MIN;
        auto dfs = [&](auto&& self,TreeNode* node)->int{
            if(!node) return 0;
            int left = std::max(self(self,node->left),0);
            int right = std::max(self(self,node->right),0);
            ans = std::max(ans,node->val+left+right);
            return node->val + std::max(left,right);//这里只返回一边,因为上去一个节点之后,如果下面是两边就重复
        };dfs(dfs,root);
        return ans;
    }
};
```
**C++ 知识点：**
- 全局答案初始化为 `INT_MIN`，确保全为负数时仍会选到一个非空路径。
- 递归返回值只能接一侧子树；左右两侧相加只用于以当前节点为最高点的全局候选路径。

### Python 代码
```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class Solution:
    def maxPathSum(self, root: TreeNode | None) -> int:
        ans = float('-inf')
        def dfs(node):
            nonlocal ans
            if not node: return 0
            left = max(dfs(node.left),0)
            right = max(dfs(node.right),0)
            ans = max(ans,node.val+left+right)
            return node.val + max(left,right)
        dfs(root)
        return ans
```
**Python 知识点：**
- 嵌套 `dfs` 给外层变量赋值前声明 `nonlocal ans`。
- `float('-inf')` 可作负无穷初值；更新后的答案在整数节点值下会成为整数。

## 岛屿数量

**题目描述：** 给定只包含字符 '1'（陆地）和 '0'（水）的二维网格，统计岛屿数量。岛屿由上下左右相邻的陆地组成，网格边界之外不相连。

**示例：** `grid = [["1", "1", "0"], ["1", "0", "0"], ["0", "0", "1"]]`，输出 `2`。

**解题思路：**
1. 逐格扫描网格；每遇到一个尚未访问的陆地，就发现一座新岛屿并将计数加一。
2. 从该格开始用 BFS 或 DFS 遍历所有上下左右连通的陆地，并将它们标记为已访问。
3. 所有格子扫描完成后，返回启动过的搜索次数；C++ 直接把陆地改成水，Python 使用独立访问矩阵。

### C++ 代码
```cpp
class Solution {
public:
    int numIslands(vector<vector<char>>& grid) {
        if(grid.empty() || grid[0].empty()) return 0;
        int count = 0;
        vector<pair<int,int>> directions{{1,0},{-1,0},{0,1},{0,-1}};
        int m = grid.size();
        int n = grid[0].size();
        for(int i=0;i<m;++i){
            for(int j=0;j<n;++j){
                if(grid[i][j]=='0') continue;
                count++;
                queue<pair<int,int>> qu;
                qu.push({i,j});
                grid[i][j] = '0';
                while(!qu.empty()){
                    auto [row,col] = qu.front();
                    qu.pop();
                    for(auto& next:directions){
                        int next_row = row + next.first;
                        int next_col = col + next.second;
                        if(next_row>=0 && next_row<m && next_col>=0 && next_col<n && grid[next_row][next_col]=='1'){
                            qu.push({next_row,next_col});
                            grid[next_row][next_col]='0';
                        }
                    }
                }
            }
        }
        return count;
    }
};
```
**C++ 知识点：**
- `auto [row, col] = qu.front()` 是 C++17 结构化绑定；这里按值复制坐标对，之后再弹出队首。
- 搜索时把已入队陆地立即改成 '0'，防止同一格从多个方向重复入队；这会原地修改输入。

### Python 代码
```python
class Solution:
    def numIslands(self, grid: List[List[str]]) -> int:
        if not grid or not grid[0]: return 0
        direction = [(1,0),(-1,0),(0,1),(0,-1)]
        m, n = len(grid), len(grid[0])
        visited = [[False]*n for _ in range(m)]
        count = 0
        for i in range(m):
            for j in range(n):
                if visited[i][j] or grid[i][j]=='0':
                    continue
                count += 1
                visited[i][j] = True
                qu = deque([(i,j)])
                while qu:
                    row, col = qu.popleft()
                    for d_r, d_c in direction:
                        next_row = row+d_r
                        next_col = col+d_c
                        if 0<=next_row<=m-1 and 0<=next_col<=n-1 and grid[next_row][next_col]=='1' and not visited[next_row][next_col]:
                            qu.append((next_row,next_col))
                            visited[next_row][next_col] = True
        return count
```
**Python 知识点：**
- 访问矩阵使用 `[[False] * n for _ in range(m)]`，确保每一行是独立列表。
- 使用 `deque.popleft()` 从队首 O(1) 出队执行广度优先搜索；若用普通列表的 `pop(0)` 会触发 O(n) 元素搬移。

## 腐烂的橘子

**题目描述：** 给定网格：`0` 表示空格、`1` 表示新鲜橘子、`2` 表示腐烂橘子。每分钟所有腐烂橘子会同时使上下左右相邻的新鲜橘子腐烂；返回全部腐烂所需的最少分钟数，若有橘子永远无法腐烂则返回 `-1`。

**示例：** `grid = [[2, 1, 1], [1, 1, 0], [0, 1, 1]]`，输出 `4`。

**解题思路：**
1. 先把所有初始腐烂橘子同时加入队列，并统计新鲜橘子数量。
2. 按队列当前层扩散：一层代表一分钟；新腐烂的橘子立即标记并加入下一层。
3. 每处理完一层增加分钟数；没有新鲜橘子时返回分钟数，队列耗尽仍有新鲜橘子则返回 `-1`。初始没有新鲜橘子时答案为 `0`。

### C++ 代码
```cpp
class Solution {
public:
    int orangesRotting(vector<vector<int>>& grid) {
        int m = grid.size();
        int n = grid[0].size();

        queue<pair<int, int>> q;
        int fresh = 0;

        for (int i = 0; i < m; ++i) {
            for (int j = 0; j < n; ++j) {
                if (grid[i][j] == 2) {
                    q.push({i, j});
                } else if (grid[i][j] == 1) {
                    ++fresh;
                }
            }
        }

        if (fresh == 0) return 0;

        vector<pair<int, int>> directions{{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        int minutes = 0;

        while (!q.empty() && fresh > 0) {
            int size = q.size();

            // 当前这一层同时腐烂
            for (int k = 0; k < size; ++k) {
                auto [r, c] = q.front();
                q.pop();

                for (auto& [dr, dc] : directions) {
                    int nr = r + dr;
                    int nc = c + dc;

                    if (nr >= 0 && nr < m && nc >= 0 && nc < n &&
                        grid[nr][nc] == 1) {
                        grid[nr][nc] = 2;
                        --fresh;
                        q.push({nr, nc});
                    }
                }
            }

            ++minutes;
        }

        return fresh == 0 ? minutes : -1;
    }
};
```
**C++ 知识点：**
- `int size = q.size()` 固定本轮层大小，确保同一分钟新加入的橘子不会在本轮继续传播。
- `auto& [dr, dc]` 通过结构化绑定引用方向对，避免复制，并保留原容器元素。

### Python 代码
```python
class Solution:
    def orangesRotting(self, grid: List[List[int]]) -> int:
        # 多源广度优先
        m, n = len(grid), len(grid[0])
        fresh = 0
        qu = deque()
        for i in range(m):
            for j in range(n):
                if grid[i][j]==1:
                    fresh += 1
                if grid[i][j]==2:
                    qu.append((i,j))
        if fresh==0: return 0
        minutes = 0
        directions = {(1,0),(-1,0),(0,-1),(0,1)}
        while qu and fresh:
            size = len(qu)
            for _ in range(size):
                r, c = qu.popleft()
                for delta_r,delta_c in directions:
                    nxt_r, nxt_c = r+delta_r, c+delta_c
                    if 0<=nxt_r<m and 0<=nxt_c<n and grid[nxt_r][nxt_c]==1:
                        qu.append((nxt_r,nxt_c))
                        grid[nxt_r][nxt_c] = 2
                        fresh -= 1
            minutes += 1
        return minutes if fresh==0 else -1
```
**Python 知识点：**
- `deque.popleft()` 按加入顺序逐层处理多个起点，构成多源 BFS。
- 方向集合的迭代顺序不固定，但四个方向只决定访问先后，不影响按层计算的最短分钟数。

## 课程表

**题目描述：** 有 `numCourses` 门课程，先修关系 `prerequisites[i] = [a, b]` 表示必须先完成课程 `b` 才能学习课程 `a`。请判断是否存在一种顺序完成所有课程；先修关系形成环时无法完成。

**示例：** `numCourses = 2`，`prerequisites = [[1, 0]]`，输出 `true`。

**解题思路：**
1. 把课程和先修关系建成有向图，并统计每个节点的入度。当前代码将边统一反向存为“课程指向其先修课”；整体反转图不改变是否存在环。
2. 把入度为 `0` 的课程加入队列，依次取出并移除其出边；相邻节点入度降到 `0` 时加入队列。
3. 统计处理节点数：若等于课程数则图无环，所有课程可完成；否则存在环。

### C++ 代码
```cpp
class Solution {
public:
    bool canFinish(int numCourses, vector<vector<int>>& prerequisites) {
        // 用邻接表建反向图（课程 -> 先修课）并统计每个节点的入度，使用 Kahn 算法检测环
        vector<vector<int>> graph(numCourses,vector<int>());
        vector<int> indegree(numCourses,0);
        for(auto requi:prerequisites){
            graph[requi[0]].push_back(requi[1]);
            indegree[requi[1]]++;
        }

        queue<int> qu;
        int count = 0;
        for(int i=0;i<numCourses;++i){
            if(indegree[i]==0){
                qu.push(i);
            }
        }
        
        while(!qu.empty()){
            int cur_course = qu.front();
            qu.pop();
            count++;// 当前节点出队，降低其反向邻接节点的入度
            for(int i:graph[cur_course]){
                indegree[i]--;
                if(indegree[i]==0){
                    qu.push(i);
                }
            }
        }
        
        return count==numCourses;
    }
};
```
**C++ 知识点：**
- `vector<vector<int>> graph(numCourses)` 创建每门课各自的邻接表；`indegree` 用整数向量计数。
- 当前图的边方向与题目依赖方向相反，但整张图反向后环仍然存在或不存在，故用于环检测仍成立。

### Python 代码
```python
class Solution:
    def canFinish(self, numCourses: int, prerequisites: list[list[int]]) -> bool:
        edge = len(prerequisites)
        # 用邻接表存反向边（课程 u 指向其先修课 v）并统计 v 的入度
        graph = [[] for _ in range(numCourses)]
        indegree = [0]*numCourses
        for u,v in prerequisites:
            graph[u].append(v)
            indegree[v] += 1
        # 将入度为零的节点加入队列中
        qu = deque()
        count = 0
        for i in range(numCourses):
            if indegree[i]==0:
                qu.append(i)
        # 遍历队列，出队节点计数后降低其邻接先修课的入度
        while qu:
            cur = qu.popleft()
            count += 1
            for i in graph[cur]:
                indegree[i] -= 1
                if indegree[i]==0:
                    qu.append(i)
        return count==numCourses

```
**Python 知识点：**
- `for u, v in prerequisites` 用序列解包直接取出一条二元关系。
- `[[] for _ in range(numCourses)]` 为每门课创建独立邻接表，不能写成 `[[]] * numCourses`，否则各项会指向同一个列表。

## 实现 Trie (前缀树)

**题目描述：** 实现前缀树 `Trie`，支持初始化、插入仅含小写英文字母的字符串 `insert(word)`、精确查找完整字符串 `search(word)`，以及判断是否存在以 `prefix` 开头的字符串 `startsWith(prefix)`。

**示例：** 依次执行 `insert("apple")`、`search("apple")`、`search("app")`、`startsWith("app")`、`insert("app")`、`search("app")`，查询结果依次为 `true`、`false`、`true`、`true`。

**解题思路：**
1. 每个节点维护 26 个小写字母对应的子节点指针，以及标记该节点是否为某个完整单词结尾的布尔值 `isEnd`。
2. 插入时从根节点沿字符逐层向下，缺少子节点就新建，走到末尾后将 `isEnd` 设为 `true`。
3. 抽取公共辅助函数 `findNode` 沿路径向下匹配；`startsWith` 只需路径存在，`search` 还要求终点 `isEnd` 为真。

### C++ 代码
```cpp
class Trie {
    struct Node {
        array<unique_ptr<Node>, 26> next{};
        bool isEnd = false;
    };
    unique_ptr<Node> root;

    Node* findNode(const string& s) const {
        Node* cur = root.get();
        for (char c : s) {
            int idx = c - 'a';
            if (!cur->next[idx]) return nullptr;
            cur = cur->next[idx].get();
        }
        return cur;
    }

public:
    Trie() : root(make_unique<Node>()) {}

    void insert(string word) {
        Node* cur = root.get();
        for (char c : word) {
            int idx = c - 'a';
            if (!cur->next[idx]) {
                cur->next[idx] = make_unique<Node>();
            }
            cur = cur->next[idx].get();
        }
        cur->isEnd = true;
    }

    bool search(string word) {
        Node* node = findNode(word);
        return node != nullptr && node->isEnd;
    }

    bool startsWith(string prefix) {
        return findNode(prefix) != nullptr;
    }
};
```
**C++ 知识点：**
- `std::array<std::unique_ptr<Node>, 26>` 配合值初始化 `{}` 将 26 个子指针默认置空，对象析构时会自动递归释放整棵树，无需手写析构函数。
- `findNode` 返回只用于观察的裸指针 `cur.get()`，所有权仍由 `unique_ptr` 持有，避免无意义的引用计数或拷贝开销。

### Python 代码
```python
class TrieNode:
    def __init__(self) -> None:
        self.children: dict[str, TrieNode] = {}
        self.is_end: bool = False


class Trie:
    def __init__(self) -> None:
        self.root = TrieNode()

    def _find_node(self, s: str) -> TrieNode | None:
        cur = self.root
        for ch in s:
            if ch not in cur.children:
                return None
            cur = cur.children[ch]
        return cur

    def insert(self, word: str) -> None:
        cur = self.root
        for ch in word:
            if ch not in cur.children:
                cur.children[ch] = TrieNode()
            cur = cur.children[ch]
        cur.is_end = True

    def search(self, word: str) -> bool:
        node = self._find_node(word)
        return node is not None and node.is_end

    def startsWith(self, prefix: str) -> bool:
        return self._find_node(prefix) is not None
```
**Python 知识点：**
- 子节点用字典 `dict[str, TrieNode]` 按需分配键，只存储实际出现的字母分支，稀疏场景下比定长 26 槽列表更省空间。
- `search` 和 `startsWith` 共用私有辅助方法 `_find_node`，前者额外校验 `node.is_end` 以区分前缀与完整词。

## 全排列

**题目描述：** 给定不含重复元素的整数数组 `nums`，返回所有可能的全排列。排列及结果顺序不限。

**示例：** `nums = [1, 2, 3]`，输出 `[[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]`。

**解题思路：**
1. 用回溯枚举每个位置放哪个数，并用布尔数组 `used` 记录当前路径中已选过的元素下标。
2. 每次选择一个未使用的数追加到 `path`，标记已使用并递归下一层。
3. 当 `path` 长度等于原数组长度时记录一组排列；返回前弹出末尾元素并恢复 `used` 状态。

### C++ 代码
```cpp
class Solution {
public:
    vector<vector<int>> permute(vector<int>& nums) {
        int n = nums.size();
        vector<vector<int>> ans;
        vector<int> path;
        vector<bool> used(n, false);
        auto dfs = [&](auto&& self) -> void {
            if (static_cast<int>(path.size()) == n) {
                ans.push_back(path);
                return;
            }
            for (int i = 0; i < n; ++i) {
                if (used[i]) continue;
                used[i] = true;
                path.push_back(nums[i]);
                self(self);
                path.pop_back();
                used[i] = false;
            }
        };
        dfs(dfs);
        return ans;
    }
};
```
**C++ 知识点：**
- `ans.push_back(path)` 会按值复制当前路径向量，后续在 `path` 上执行 `pop_back` 不会影响已收集的结果。
- 递归 lambda 通过自身参数 `self` 发起递归调用，捕获外部的 `ans`、`path`、`used` 引用，无需在类中声明成员变量。

### Python 代码
```python
class Solution:
    def permute(self, nums: list[int]) -> list[list[int]]:
        ans = []
        path = []
        used = [False] * len(nums)

        def dfs() -> None:
            if len(path) == len(nums):
                ans.append(path.copy())
                return
            for i, x in enumerate(nums):
                if used[i]:
                    continue
                used[i] = True
                path.append(x)
                dfs()
                path.pop()
                used[i] = False

        dfs()
        return ans
```
**Python 知识点：**
- 收集答案时必须写成 `ans.append(path.copy())`（或 `path[:]`），直接 `ans.append(path)` 只会存下同一个列表引用，回溯结束后全部变空。
- `used` 与 `path` 属于可变列表，嵌套函数 `dfs` 原地修改它们时不需要声明 `nonlocal`。

## 子集

**题目描述：** 给定元素互不相同的整数数组 `nums`，返回该数组所有可能的子集（幂集）。解集不能包含重复子集，返回顺序不限。

**示例：** `nums = [1, 2, 3]`，输出 `[[], [1], [2], [3], [1, 2], [1, 3], [2, 3], [1, 2, 3]]`。

**解题思路：**
1. 用起点下标 `start` 控制每层只能从后续位置挑选元素，避免选出元素相同但顺序不同的重复子集。
2. 每次进入递归时当前 `path` 本身就是一个合法子集，直接加入答案。
3. 枚举 `i` 从 `start` 到末尾，将 `nums[i]` 加入路径并递归到 `i + 1`，返回后弹出恢复状态。

### C++ 代码
```cpp
class Solution {
public:
    vector<vector<int>> subsets(vector<int>& nums) {
        int n = nums.size();
        vector<vector<int>> ans;
        vector<int> path;
        auto dfs = [&](auto&& self, int start) -> void {
            ans.push_back(path);
            for (int i = start; i < n; ++i) {
                path.push_back(nums[i]);
                self(self, i + 1);
                path.pop_back();
            }
        };
        dfs(dfs, 0);
        return ans;
    }
};
```
**C++ 知识点：**
- 与全排列不同，子集问题在进入 `dfs` 的第一时间收集 `path`，因此空集 `[]` 会在根调用处自然加入结果。
- 递归传递下标 `i + 1` 而非截取子向量，避免每层复制数组。

### Python 代码
```python
class Solution:
    def subsets(self, nums: list[int]) -> list[list[int]]:
        ans = []
        path = []

        def dfs(start: int) -> None:
            ans.append(path.copy())
            for i in range(start, len(nums)):
                path.append(nums[i])
                dfs(i + 1)
                path.pop()

        dfs(0)
        return ans
```
**Python 知识点：**
- 同样需要 `path.copy()` 保存当前快照，防止后续 `path.append` 和 `path.pop` 改写已记录的子集。
- 用 `range(start, len(nums))` 推进可选范围，保证索引严格递增，所有子集天然唯一。

## 电话号码的字母组合

**题目描述：** 给定仅包含数字 `'2'` 到 `'9'` 的字符串 `digits`，返回它能表示的所有字母组合。数字到字母的映射与传统九宫格电话按键相同；输入为空时返回空列表。

**示例：** `digits = "23"`，输出 `["ad", "ae", "af", "bd", "be", "bf", "cd", "ce", "cf"]`。

**解题思路：**
1. 预先建立数字到对应候选字母串的映射表，若 `digits` 为空直接返回空列表。
2. 按位置下标 `idx` 递归：当前位置取出对应字母集合，依次填入路径字符串并推进到 `idx + 1`。
3. 当 `idx` 到达 `digits` 长度时，将当前完整字符串加入结果。

### C++ 代码
```cpp
class Solution {
public:
    vector<string> letterCombinations(string digits) {
        if (digits.empty()) return {};
        static const array<string, 10> mapping = {
            "", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"
        };
        vector<string> ans;
        string path;
        auto dfs = [&](auto&& self, int idx) -> void {
            if (idx == static_cast<int>(digits.size())) {
                ans.push_back(path);
                return;
            }
            for (char c : mapping[digits[idx] - '0']) {
                path.push_back(c);
                self(self, idx + 1);
                path.pop_back();
            }
        };
        dfs(dfs, 0);
        return ans;
    }
};
```
**C++ 知识点：**
- `static const array<string, 10>` 只在首次调用时初始化一次，避免每次调用函数都重新构造映射表。
- `std::string` 支持 `push_back` 和 `pop_back`，适合作为可回溯字符栈原地拼接路径。

### Python 代码
```python
class Solution:
    def letterCombinations(self, digits: str) -> list[str]:
        if not digits:
            return []
        mapping = {
            "2": "abc", "3": "def", "4": "ghi", "5": "jkl",
            "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz",
        }
        ans = []
        path = []

        def dfs(idx: int) -> None:
            if idx == len(digits):
                ans.append("".join(path))
                return
            for ch in mapping[digits[idx]]:
                path.append(ch)
                dfs(idx + 1)
                path.pop()

        dfs(0)
        return ans
```
**Python 知识点：**
- Python 字符串不可变，使用字符列表 `path` 配合 `push`/`pop`，仅在叶子节点调用 `"".join(path)` 拼接，比逐层拼接新字符串更省内存。
- 开头显式处理 `not digits`；若漏掉该判断，空输入会到达叶子节点并错误返回 `[""]`。

## 组合总和

**题目描述：** 给定无重复正整数数组 `candidates` 和目标整数 `target`，找出所有和为 `target` 的组合。`candidates` 中的每个数字可以无限制重复选取，但不同组合的元素频次不能完全相同。

**示例：** `candidates = [2, 3, 6, 7]`，`target = 7`，输出 `[[2, 2, 3], [7]]`。

**解题思路：**
1. 先对 `candidates` 升序排序，便于后续剪枝。
2. 递归时维护起点 `start` 与剩余目标 `rem`；因为允许重复选当前数，下一层继续从 `i`（而非 `i + 1`）开始枚举，但不能回头选 `i` 之前的数，避免重复组合。
3. 一旦 `candidates[i] > rem` 就直接 `break` 终止本层循环；当 `rem == 0` 时记录当前组合。

### C++ 代码
```cpp
class Solution {
public:
    vector<vector<int>> combinationSum(vector<int>& candidates, int target) {
        sort(candidates.begin(), candidates.end());
        int n = candidates.size();
        vector<vector<int>> ans;
        vector<int> path;
        auto dfs = [&](auto&& self, int start, int rem) -> void {
            if (rem == 0) {
                ans.push_back(path);
                return;
            }
            for (int i = start; i < n; ++i) {
                if (candidates[i] > rem) break;
                path.push_back(candidates[i]);
                self(self, i, rem - candidates[i]);
                path.pop_back();
            }
        };
        dfs(dfs, 0, target);
        return ans;
    }
};
```
**C++ 知识点：**
- 先排序再在循环中用 `if (candidates[i] > rem) break;` 剪枝，能一次性跳过当前及之后所有更大的候选数。
- 递归传入 `i` 而非 `i + 1` 允许同一元素被重复使用，同时限制下标不回退以去重。

### Python 代码
```python
class Solution:
    def combinationSum(self, candidates: list[int], target: int) -> list[list[int]]:
        candidates.sort()
        ans = []
        path = []

        def dfs(start: int, rem: int) -> None:
            if rem == 0:
                ans.append(path.copy())
                return
            for i in range(start, len(candidates)):
                if candidates[i] > rem:
                    break
                path.append(candidates[i])
                dfs(i, rem - candidates[i])
                path.pop()

        dfs(0, target)
        return ans
```
**Python 知识点：**
- `candidates.sort()` 会原地改变输入数组；题目不要求保留原顺序，排序后的早停剪枝能显著减少无效递归分支。
- 递归基 `rem == 0` 时加入 `path.copy()`，避免结果列表共享同一个可变 `path` 引用。

## 括号生成

**题目描述：** 给定正整数 `n`，生成并返回所有由 `n` 对括号组成的有效括号字符串，任意顺序均可。

**示例：** `n = 3`，输出 `["((()))", "(()())", "(())()", "()(())", "()()()"]`。

**解题思路：**
1. 用回溯构造长度为 `2n` 的括号串，记录当前已放入的左括号数 `open` 与右括号数 `close`。
2. 只要 `open < n`，就可以放一个 `'('`；只要 `close < open`，就可以放一个 `')'`。
3. 两条约束保证任意前缀的右括号数都不超过左括号数，因此到达长度 `2n` 时必然合法，无需额外校验。

### C++ 代码
```cpp
class Solution {
public:
    vector<string> generateParenthesis(int n) {
        vector<string> ans;
        string path;
        auto dfs = [&](auto&& self, int open, int close) -> void {
            if (static_cast<int>(path.size()) == 2 * n) {
                ans.push_back(path);
                return;
            }
            if (open < n) {
                path.push_back('(');
                self(self, open + 1, close);
                path.pop_back();
            }
            if (close < open) {
                path.push_back(')');
                self(self, open, close + 1);
                path.pop_back();
            }
        };
        dfs(dfs, 0, 0);
        return ans;
    }
};
```
**C++ 知识点：**
- 利用 `close < open` 在构造过程中直接剪掉非法前缀，每条到达长度 `2 * n` 的路径都天然是有效括号组合。
- 仅使用一个 `string path` 配合 `push_back`/`pop_back`，避免每层按值复制中间字符串。

### Python 代码
```python
class Solution:
    def generateParenthesis(self, n: int) -> list[str]:
        ans = []
        path = []

        def dfs(open_cnt: int, close_cnt: int) -> None:
            if len(path) == 2 * n:
                ans.append("".join(path))
                return
            if open_cnt < n:
                path.append("(")
                dfs(open_cnt + 1, close_cnt)
                path.pop()
            if close_cnt < open_cnt:
                path.append(")")
                dfs(open_cnt, close_cnt + 1)
                path.pop()

        dfs(0, 0)
        return ans
```
**Python 知识点：**
- 形参命名为 `open_cnt` 而非 `open`，避免遮蔽 Python 内置函数 `open()`。
- `path` 用列表模拟字符栈，在终点处用 `"".join(path)` 一次性生成目标字符串。

## 单词搜索

**题目描述：** 给定 `m × n` 二维字符网格 `board` 和非空字符串 `word`，判断是否存在一条由上下左右相邻格连成的路径，按顺序拼出 `word`。同一单元格在单次匹配中不能重复使用。

**示例：** `board = [["A", "B", "C", "E"], ["S", "F", "C", "S"], ["A", "D", "E", "E"]]`，`word = "ABCCED"`，输出 `true`。

**解题思路：**
1. 遍历网格中的每个单元格，将其作为 `word[0]` 的候选起点启动 DFS。
2. 若当前格子字符不匹配返回 `false`；若已是最后一个字符则返回 `true`。
3. 暂存当前字符并将其改写为特殊标记，向四个相邻方向递归；无论分支是否命中，退出前都恢复原字符。

### C++ 代码
```cpp
class Solution {
public:
    bool exist(vector<vector<char>>& board, string word) {
        int m = board.size(), n = board[0].size();
        int len = word.size();
        static constexpr int dirs[4][2] = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        auto dfs = [&](auto&& self, int r, int c, int idx) -> bool {
            if (board[r][c] != word[idx]) return false;
            if (idx + 1 == len) return true;
            char saved = board[r][c];
            board[r][c] = '\0';
            for (const auto& d : dirs) {
                int nr = r + d[0], nc = c + d[1];
                if (nr >= 0 && nr < m && nc >= 0 && nc < n && board[nr][nc] != '\0') {
                    if (self(self, nr, nc, idx + 1)) {
                        board[r][c] = saved;
                        return true;
                    }
                }
            }
            board[r][c] = saved;
            return false;
        };
        for (int i = 0; i < m; ++i) {
            for (int j = 0; j < n; ++j) {
                if (dfs(dfs, i, j, 0)) return true;
            }
        }
        return false;
    }
};
```
**C++ 知识点：**
- 原地将已访问格子改成 `'\0'`（不会与输入英文字母冲突）省去了额外的 `visited` 二维数组；即便匹配成功返回前也恢复原字符，保证不破坏调用方输入。
- `static constexpr int dirs[4][2]` 在编译期确定四邻域偏移，避免循环中重复构造临时方向数组。

### Python 代码
```python
class Solution:
    def exist(self, board: list[list[str]], word: str) -> bool:
        m, n = len(board), len(board[0])

        def dfs(r: int, c: int, idx: int) -> bool:
            if board[r][c] != word[idx]:
                return False
            if idx + 1 == len(word):
                return True
            saved = board[r][c]
            board[r][c] = "#"
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nr, nc = r + dr, c + dc
                if 0 <= nr < m and 0 <= nc < n and board[nr][nc] != "#":
                    if dfs(nr, nc, idx + 1):
                        board[r][c] = saved
                        return True
            board[r][c] = saved
            return False

        for i in range(m):
            for j in range(n):
                if dfs(i, j, 0):
                    return True
        return False
```
**Python 知识点：**
- Python 字符本身是长度为 `1` 的字符串，可以用不在字母表内的 `"#"` 原地标记已访问状态并在回溯时还原。
- 链式比较 `0 <= nr < m and 0 <= nc < n` 简洁地完成网格边界检查。

## 分割回文串

**题目描述：** 给定非空字符串 `s`，请将 `s` 分割成若干子串，使每个子串都是回文串，返回所有可能的分割方案。

**示例：** `s = "aab"`，输出 `[["a", "a", "b"], ["aa", "b"]]`。

**解题思路：**
1. 先用二维动态规划预处理 `isPal[i][j]`，表示子串 `s[i..j]` 是否为回文，以便后续 `O(1)` 查询。
2. 状态转移按左端点 `i` 从大到小、右端点 `j` 从 `i` 到 `n - 1` 填表：`s[i] == s[j]` 且长度不超过 `3` 或内部 `isPal[i + 1][j - 1]` 为真。
3. 再从下标 `0` 开始回溯切分：每次枚举满足 `isPal[start][end]` 的右端点 `end`，加入切片后递归处理 `end + 1`。

### C++ 代码
```cpp
class Solution {
public:
    vector<vector<string>> partition(string s) {
        int n = s.size();
        vector<vector<bool>> isPal(n, vector<bool>(n, false));
        for (int i = n - 1; i >= 0; --i) {
            for (int j = i; j < n; ++j) {
                isPal[i][j] = (s[i] == s[j]) && (j - i <= 2 || isPal[i + 1][j - 1]);
            }
        }
        vector<vector<string>> ans;
        vector<string> path;
        auto dfs = [&](auto&& self, int start) -> void {
            if (start == n) {
                ans.push_back(path);
                return;
            }
            for (int end = start; end < n; ++end) {
                if (!isPal[start][end]) continue;
                path.push_back(s.substr(start, end - start + 1));
                self(self, end + 1);
                path.pop_back();
            }
        };
        dfs(dfs, 0);
        return ans;
    }
};
```
**C++ 知识点：**
- 预处理 `isPal` 需要先算 `i + 1`，因此外层循环按 `i` 倒序推进；条件 `j - i <= 2` 统一处理长度为 `1`、`2`、`3` 的基例，且短路避免越界访问。
- `s.substr(start, end - start + 1)` 第二个参数是子串长度而非右下标，闭区间长度需要加 `1`。

### Python 代码
```python
class Solution:
    def partition(self, s: str) -> list[list[str]]:
        n = len(s)
        is_pal = [[False] * n for _ in range(n)]
        for i in range(n - 1, -1, -1):
            for j in range(i, n):
                is_pal[i][j] = (s[i] == s[j]) and (j - i <= 2 or is_pal[i + 1][j - 1])

        ans = []
        path = []

        def dfs(start: int) -> None:
            if start == n:
                ans.append(path.copy())
                return
            for end in range(start, n):
                if is_pal[start][end]:
                    path.append(s[start : end + 1])
                    dfs(end + 1)
                    path.pop()

        dfs(0)
        return ans
```
**Python 知识点：**
- 二维布尔表必须用 `[[False] * n for _ in range(n)]` 生成独立行，不能写成 `[[False] * n] * n`。
- 切片 `s[start : end + 1]` 右开区间不包含 `end + 1`，因此右边界需写 `end + 1`。

## N 皇后

**题目描述：** 在 `n × n` 的棋盘上放置 `n` 个皇后，使任意两个皇后不在同一行、同一列或同一斜线上。返回所有不同的棋盘方案，其中 `'Q'` 表示皇后、`'.'` 表示空位。

**示例：** `n = 4`，输出 `[[".Q..", "...Q", "Q...", "..Q."], ["..Q.", "Q...", "...Q", ".Q.."]]`。

**解题思路：**
1. 按行递归，每行恰好放一个皇后，从而天然避免同行冲突。
2. 用三个标记结构分别记录已被占用的列 `c`、主对角线 `r - c` 和副对角线 `r + c`。
3. 在当前行尝试所有无冲突的列并记录列号；到达第 `n` 行时按每行皇后列号构造棋盘字符串。

### C++ 代码
```cpp
class Solution {
public:
    vector<vector<string>> solveNQueens(int n) {
        vector<vector<string>> ans;
        vector<int> queens(n, -1);
        vector<bool> col(n, false), diag1(2 * n - 1, false), diag2(2 * n - 1, false);
        auto dfs = [&](auto&& self, int r) -> void {
            if (r == n) {
                vector<string> board(n, string(n, '.'));
                for (int i = 0; i < n; ++i) board[i][queens[i]] = 'Q';
                ans.push_back(std::move(board));
                return;
            }
            for (int c = 0; c < n; ++c) {
                int d1 = r - c + n - 1, d2 = r + c;
                if (col[c] || diag1[d1] || diag2[d2]) continue;
                col[c] = diag1[d1] = diag2[d2] = true;
                queens[r] = c;
                self(self, r + 1);
                col[c] = diag1[d1] = diag2[d2] = false;
            }
        };
        dfs(dfs, 0);
        return ans;
    }
};
```
**C++ 知识点：**
- 主对角线差值 `r - c` 的取值范围是 `[-(n - 1), n - 1]`，加上偏移 `n - 1` 后映射到非负下标 `[0, 2n - 2]`，可直接用 `vector<bool>` 做 `O(1)` 判重。
- 构造好 `board` 后用 `ans.push_back(std::move(board))` 转移整组字符串，减少一次深度拷贝。

### Python 代码
```python
class Solution:
    def solveNQueens(self, n: int) -> list[list[str]]:
        ans = []
        queens = [-1] * n
        cols = set()
        diag1 = set()
        diag2 = set()

        def dfs(r: int) -> None:
            if r == n:
                ans.append(["." * c + "Q" + "." * (n - c - 1) for c in queens])
                return
            for c in range(n):
                if c in cols or (r - c) in diag1 or (r + c) in diag2:
                    continue
                cols.add(c)
                diag1.add(r - c)
                diag2.add(r + c)
                queens[r] = c
                dfs(r + 1)
                cols.remove(c)
                diag1.remove(r - c)
                diag2.remove(r + c)

        dfs(0)
        return ans
```
**Python 知识点：**
- Python 集合可以直接存负数，因此 `diag1` 直接记录 `r - c` 即可，不必像数组下标那样加偏移。
- 只有到达最后一行时才通过 `"." * c + "Q" + "." * (n - c - 1)` 构造棋盘字符串，中间层只维护整型数组 `queens`。

## 搜索插入位置

**题目描述：** 给定无重复元素的升序整数数组 `nums` 和目标值 `target`。若目标值存在于数组中，返回其下标；否则返回它按顺序插入后的下标，要求时间复杂度为 O(log n)。

**示例：** `nums = [1, 3, 5, 6]`，`target = 2`，输出 `1`。

**解题思路：**
1. 问题等价于寻找第一个大于或等于 `target` 的元素下标。
2. 维护闭区间 `[l, r]` 做二分查找：若 `nums[mid] < target`，说明插入位置在右侧，令 `l = mid + 1`；否则收缩右边界 `r = mid - 1`。
3. 循环结束时 `l` 恰好落在首个大于等于 `target` 的位置（若全部元素都小于 `target`，则为 `n`）。

### C++ 代码
```cpp
class Solution {
public:
    int searchInsert(vector<int>& nums, int target) {
        int l = 0, r = static_cast<int>(nums.size()) - 1;
        while (l <= r) {
            int mid = l + (r - l) / 2;
            if (nums[mid] < target) l = mid + 1;
            else r = mid - 1;
        }
        return l;
    }
};
```
**C++ 知识点：**
- `r` 使用有符号 `int` 并由 `static_cast<int>(nums.size()) - 1` 初始化，当数组为空或目标小于首元素时 `r` 允许减到 `-1` 并正常退出循环。
- 用 `l + (r - l) / 2` 计算中点可避免 `l + r` 发生有符号整数溢出。

### Python 代码
```python
class Solution:
    def searchInsert(self, nums: list[int], target: int) -> int:
        l, r = 0, len(nums) - 1
        while l <= r:
            mid = (l + r) // 2
            if nums[mid] < target:
                l = mid + 1
            else:
                r = mid - 1
        return l
```
**Python 知识点：**
- 闭区间写法下每次都会严格排除 `mid`，因此条件 `l <= r` 必然终止，退出时 `l == r + 1`。
- Python 标准库 `bisect.bisect_left(nums, target)` 与这里的返回值完全一致。

## 搜索二维矩阵

**题目描述：** 给定 `m × n` 整数矩阵 `matrix`，满足每行从左到右非严格递增，且每行第一个数大于上一行最后一个数。请用 O(log(mn)) 时间判断 `target` 是否存在于矩阵中。

**示例：** `matrix = [[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]]`，`target = 3`，输出 `true`。

**解题思路：**
1. 按行优先顺序展开，整个矩阵等价于一个长度为 `m × n` 的有序一维序列。
2. 在 `[0, m * n - 1]` 范围内做标准二分查找。
3. 每次将一维中点 `mid` 还原为二维坐标 `(mid / n, mid % n)` 进行比较，找到返回 `true`，耗尽区间返回 `false`。

### C++ 代码
```cpp
class Solution {
public:
    bool searchMatrix(vector<vector<int>>& matrix, int target) {
        int m = matrix.size(), n = matrix[0].size();
        int l = 0, r = m * n - 1;
        while (l <= r) {
            int mid = l + (r - l) / 2;
            int val = matrix[mid / n][mid % n];
            if (val == target) return true;
            if (val < target) l = mid + 1;
            else r = mid - 1;
        }
        return false;
    }
};
```
**C++ 知识点：**
- 一维下标还原成二维行列时除以和模的都是列数 `n`，而不是行数 `m`。
- 没有实际构造展平后的 `vector`，坐标映射只在 O(1) 时间内完成，额外空间为 O(1)。

### Python 代码
```python
class Solution:
    def searchMatrix(self, matrix: list[list[int]], target: int) -> bool:
        m, n = len(matrix), len(matrix[0])
        l, r = 0, m * n - 1
        while l <= r:
            mid = (l + r) // 2
            val = matrix[mid // n][mid % n]
            if val == target:
                return True
            if val < target:
                l = mid + 1
            else:
                r = mid - 1
        return False
```
**Python 知识点：**
- `mid // n` 执行整数地板除取得行号；若误用单斜杠 `/` 会得到浮点数并导致下标类型错误。
- 条件 `val < target` 与 `else` 均收窄区间，循环至多执行 `⌈log2(mn)⌉` 次。

## 在排序数组中查找元素的第一个和最后一个位置

**题目描述：** 给定非递减整数数组 `nums` 和目标值 `target`，返回目标值在数组中的起始和结束下标；如果数组中不包含目标值，返回 `[-1, -1]`。要求 O(log n) 时间复杂度。

**示例：** `nums = [5, 7, 7, 8, 8, 10]`，`target = 8`，输出 `[3, 4]`。

**解题思路：**
1. 实现查找第一个 `>= x` 的下界函数 `lowerBound` 和第一个 `> x` 的上界函数 `upperBound`。
2. 用 `lowerBound(target)` 找到左边界 `start`；若越界或 `nums[start] != target`，说明目标不存在，直接返回 `[-1, -1]`。
3. 目标存在时，最后一个等于 `target` 的位置就是 `upperBound(target) - 1`。

### C++ 代码
```cpp
class Solution {
public:
    vector<int> searchRange(vector<int>& nums, int target) {
        int n = nums.size();
        auto lowerBound = [&](int x) {
            int l = 0, r = n;
            while (l < r) {
                int mid = l + (r - l) / 2;
                if (nums[mid] < x) l = mid + 1;
                else r = mid;
            }
            return l;
        };
        auto upperBound = [&](int x) {
            int l = 0, r = n;
            while (l < r) {
                int mid = l + (r - l) / 2;
                if (nums[mid] <= x) l = mid + 1;
                else r = mid;
            }
            return l;
        };
        int start = lowerBound(target);
        if (start == n || nums[start] != target) {
            return {-1, -1};
        }
        return {start, upperBound(target) - 1};
    }
};
```
**C++ 知识点：**
- 单独写出 `upperBound`（条件 `<= x`）而不去查 `lowerBound(target + 1)`，可以避免 `target == INT_MAX` 时发生溢出。
- 半开区间 `[l, r)` 以 `r = n` 起步，循环结束时 `l == r` 即为分界位置，同时兼容空数组输入。

### Python 代码
```python
class Solution:
    def searchRange(self, nums: list[int], target: int) -> list[int]:
        def lower_bound(x: int) -> int:
            l, r = 0, len(nums)
            while l < r:
                mid = (l + r) // 2
                if nums[mid] < x:
                    l = mid + 1
                else:
                    r = mid
            return l

        def upper_bound(x: int) -> int:
            l, r = 0, len(nums)
            while l < r:
                mid = (l + r) // 2
                if nums[mid] <= x:
                    l = mid + 1
                else:
                    r = mid
            return l

        start = lower_bound(target)
        if start == len(nums) or nums[start] != target:
            return [-1, -1]
        return [start, upper_bound(target) - 1]
```
**Python 知识点：**
- 判断 `start == len(nums)` 必须放在 `nums[start] != target` 之前，利用 `or` 的短路求值防止空数组或全小于目标时下标越界。
- 标准库 `bisect.bisect_left` 与 `bisect.bisect_right` 分别对应这里的 `lower_bound` 和 `upper_bound`。

## 搜索旋转排序数组

**题目描述：** 原本按严格升序排列且元素互不相同的整数数组 `nums` 在某个未知下标处进行了旋转（例如 `[4, 5, 6, 7, 0, 1, 2]`）。给定目标值 `target`，用 O(log n) 时间返回它在数组中的下标，不存在则返回 `-1`。

**示例：** `nums = [4, 5, 6, 7, 0, 1, 2]`，`target = 0`，输出 `4`。

**解题思路：**
1. 取中点 `mid`，如果 `nums[mid] == target` 直接返回；否则左右两半区间中至少有一半是严格有序的。
2. 若 `nums[l] <= nums[mid]`，说明左半 `[l, mid]` 有序：检查 `target` 是否落在 `[nums[l], nums[mid])` 内，是则向左收缩，否则向右查找。
3. 反之右半 `[mid, r]` 有序：检查 `target` 是否落在 `(nums[mid], nums[r]]` 内，是则向右收缩，否则向左查找。

### C++ 代码
```cpp
class Solution {
public:
    int search(vector<int>& nums, int target) {
        int l = 0, r = static_cast<int>(nums.size()) - 1;
        while (l <= r) {
            int mid = l + (r - l) / 2;
            if (nums[mid] == target) return mid;
            if (nums[l] <= nums[mid]) {
                if (nums[l] <= target && target < nums[mid]) r = mid - 1;
                else l = mid + 1;
            } else {
                if (nums[mid] < target && target <= nums[r]) l = mid + 1;
                else r = mid - 1;
            }
        }
        return -1;
    }
};
```
**C++ 知识点：**
- 判断左半有序必须用 `<=`（`nums[l] <= nums[mid]`），因为区间只剩两个元素时 `mid == l`，此时左半段虽只有一个元素但仍有序。
- 比较值范围时必须依赖有序那一侧的两端，无序一侧可能跨越旋转断点，不能直接做范围判断。

### Python 代码
```python
class Solution:
    def search(self, nums: list[int], target: int) -> int:
        l, r = 0, len(nums) - 1
        while l <= r:
            mid = (l + r) // 2
            if nums[mid] == target:
                return mid
            if nums[l] <= nums[mid]:
                if nums[l] <= target < nums[mid]:
                    r = mid - 1
                else:
                    l = mid + 1
            else:
                if nums[mid] < target <= nums[r]:
                    l = mid + 1
                else:
                    r = mid - 1
        return -1
```
**Python 知识点：**
- `nums[l] <= target < nums[mid]` 是 Python 链式比较，能直接表达目标落在半开有序区间内，注意左端带等号而右端不带（`mid` 已单独判断过）。
- 当数组只有单调递增段未真正旋转时，`nums[l] <= nums[mid]` 始终成立，代码会自然退化为普通二分查找。

## 寻找旋转排序数组中的最小值

**题目描述：** 给定元素互不相同且经若干次旋转后的升序数组 `nums`，请用 O(log n) 时间找出并返回其中的最小元素。

**示例：** `nums = [3, 4, 5, 1, 2]`，输出 `1`。

**解题思路：**
1. 旋转后的数组由两段递增序列拼接而成，且第一段的最小值也大于第二段的最大值（除非未旋转，整体有序）。
2. 在区间 `[l, r]` 内比较中点 `nums[mid]` 与右端点 `nums[r]`：若 `nums[mid] > nums[r]`，说明 `mid` 在高处的左段，最小值一定在右侧，令 `l = mid + 1`。
3. 否则 `mid` 位于包含最小值的右段（或未旋转的有序段），令 `r = mid` 保留 `mid` 作为候选，直到 `l == r`。

### C++ 代码
```cpp
class Solution {
public:
    int findMin(vector<int>& nums) {
        int l = 0, r = static_cast<int>(nums.size()) - 1;
        while (l < r) {
            int mid = l + (r - l) / 2;
            if (nums[mid] > nums[r]) l = mid + 1;
            else r = mid;
        }
        return nums[l];
    }
};
```
**C++ 知识点：**
- 循环条件用严格小于 `l < r`，并且分支中一侧设为 `r = mid`（而非 `mid - 1`），这样在 `mid` 恰好是最小值时不会跳过答案，且 `(l + (r - l) / 2)` 向下取整保证区间严格缩小。
- 与右端点 `nums[r]` 比较能同时覆盖“正常旋转”与“未发生旋转（单调递增）”两种情况，而与 `nums[l]` 比较在未旋转时会判断失误。

### Python 代码
```python
class Solution:
    def findMin(self, nums: list[int]) -> int:
        l, r = 0, len(nums) - 1
        while l < r:
            mid = (l + r) // 2
            if nums[mid] > nums[r]:
                l = mid + 1
            else:
                r = mid
        return nums[l]
```
**Python 知识点：**
- `(l + r) // 2` 在 `l < r` 时总是满足 `mid < r`，因此 `else: r = mid` 每次至少把右边界左移一格，不会陷入死循环。
- 结束时 `l == r` 必然停在最小值位置，题目保证数组非空，可直接返回 `nums[l]`。

## 寻找两个正序数组的中位数

**题目描述：** 给定两个大小分别为 `m` 和 `n` 的升序整数数组 `nums1` 和 `nums2`，请找出并返回这两个数组合并后的中位数。要求时间复杂度为 O(log(min(m, n)))。

**示例：** `nums1 = [1, 3]`，`nums2 = [2]`，输出 `2.0`。

**解题思路：**
1. 确保对较短数组做二分划分，令左半部分总共包含 `totalLeft = (m + n + 1) / 2` 个元素；确定 `nums1` 的切分点 `i` 后，`nums2` 的切分点 `j = totalLeft - i` 随之确定。
2. 合法划分满足左半最大值不大于右半最小值，即 `nums1[i - 1] <= nums2[j]` 且 `nums2[j - 1] <= nums1[i]`（越界侧分别补正负无穷）。
3. 若 `nums1[i - 1] > nums2[j]` 说明 `i` 偏大，缩小右边界；反之增大左边界。找到合法划分后按总长度奇偶返回中位数。

### C++ 代码
```cpp
class Solution {
public:
    double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {
        if (nums1.size() > nums2.size()) {
            return findMedianSortedArrays(nums2, nums1);
        }
        int m = nums1.size(), n = nums2.size();
        int totalLeft = (m + n + 1) / 2;
        int l = 0, r = m;
        while (l <= r) {
            int i = l + (r - l) / 2;
            int j = totalLeft - i;
            int aLeft = i == 0 ? INT_MIN : nums1[i - 1];
            int aRight = i == m ? INT_MAX : nums1[i];
            int bLeft = j == 0 ? INT_MIN : nums2[j - 1];
            int bRight = j == n ? INT_MAX : nums2[j];
            if (aLeft <= bRight && bLeft <= aRight) {
                if ((m + n) % 2 == 1) return max(aLeft, bLeft);
                return (max(aLeft, bLeft) + min(aRight, bRight)) / 2.0;
            }
            if (aLeft > bRight) r = i - 1;
            else l = i + 1;
        }
        return 0.0;
    }
};
```
**C++ 知识点：**
- 递归调换参数保证 `m <= n`，从而使任何 `i ∈ [0, m]` 算出的 `j = totalLeft - i` 都必然落在 `[0, n]` 范围内，省去额外越界保护。
- 偶数长度下除以 `2.0` 而非 `2`，强制执行浮点除法避免丢失小数部分。

### Python 代码
```python
class Solution:
    def findMedianSortedArrays(self, nums1: list[int], nums2: list[int]) -> float:
        if len(nums1) > len(nums2):
            nums1, nums2 = nums2, nums1
        m, n = len(nums1), len(nums2)
        total_left = (m + n + 1) // 2
        l, r = 0, m
        while l <= r:
            i = (l + r) // 2
            j = total_left - i
            a_left = float("-inf") if i == 0 else nums1[i - 1]
            a_right = float("inf") if i == m else nums1[i]
            b_left = float("-inf") if j == 0 else nums2[j - 1]
            b_right = float("inf") if j == n else nums2[j]
            if a_left <= b_right and b_left <= a_right:
                if (m + n) % 2 == 1:
                    return float(max(a_left, b_left))
                return (max(a_left, b_left) + min(a_right, b_right)) / 2.0
            if a_left > b_right:
                r = i - 1
            else:
                l = i + 1
        return 0.0
```
**Python 知识点：**
- `float("-inf")` 和 `float("inf")` 作为切分点落在数组两端时的哨兵值，能够统一处理空数组与极值边界。
- 奇数长度分支显式返回 `float(...)`，与函数注解 `-> float` 保持类型一致。

## 有效的括号

**题目描述：** 给定仅包含 `'('`、`')'`、`'{'`、`'}'`、`'['`、`']'` 的字符串 `s`，判断括号序列是否有效。有效字符串要求每个左括号都按相同类型、正确嵌套顺序与右括号闭合。

**示例：** `s = "()[]{}"` 输出 `true`；`s = "([)]"` 输出 `false`。

**解题思路：**
1. 奇数长度字符串不可能成对闭合，可先直接返回 `false`。
2. 遇到左括号时，将期望匹配的右括号压入栈中；遇到右括号时，检查栈非空且栈顶恰好等于该右括号。
3. 扫描结束后，若栈为空说明全部括号正确配对，否则存在未闭合的左括号。

### C++ 代码
```cpp
class Solution {
public:
    bool isValid(string s) {
        if (s.size() % 2 == 1) return false;
        stack<char> st;
        for (char c : s) {
            if (c == '(') st.push(')');
            else if (c == '[') st.push(']');
            else if (c == '{') st.push('}');
            else {
                if (st.empty() || st.top() != c) return false;
                st.pop();
            }
        }
        return st.empty();
    }
};
```
**C++ 知识点：**
- 遇到左括号时直接压入对应的右括号，出栈校验只需做一次 `st.top() != c` 比较，不必再用哈希表查配对。
- 调用 `st.top()` 和 `st.pop()` 前必须先判断 `!st.empty()`，空栈访问在 C++ 中属于未定义行为。

### Python 代码
```python
class Solution:
    def isValid(self, s: str) -> bool:
        if len(s) % 2 == 1:
            return False
        pairs = {"(": ")", "[": "]", "{": "}"}
        st = []
        for ch in s:
            if ch in pairs:
                st.append(pairs[ch])
            elif not st or st.pop() != ch:
                return False
        return not st
```
**Python 知识点：**
- 字典 `pairs` 将左括号映射到右括号，`ch in pairs` 检查是否为左括号后直接把期待的右括号入栈。
- Python 列表的 `st.pop()` 会返回并移除末尾元素，因此能和判空条件 `not st` 合并在同一个 `elif` 中。

## 最小栈

**题目描述：** 设计一个支持 `push`、`pop`、`top` 和在常数时间内检索最小元素 `getMin` 的栈数据结构。题目保证 `pop`、`top`、`getMin` 只在非空栈上调用。

**示例：** 依次 `push(-2)`、`push(0)`、`push(-3)`、`getMin()` 返回 `-3`，执行 `pop()` 后 `top()` 为 `0`、`getMin()` 为 `-2`。

**解题思路：**
1. 维护主栈 `st` 存所有元素，同时维护同步辅助栈 `minSt`，其中每个位置保存当时主栈内所有元素的最小值。
2. `push(val)` 时，主栈压入 `val`，辅助栈压入 `val` 与原辅助栈顶的较小值。
3. `pop()` 时两栈同步弹出；`top()` 读主栈顶，`getMin()` 读辅助栈顶，所有操作均为 O(1)。

### C++ 代码
```cpp
class MinStack {
    stack<int> st;
    stack<int> minSt;
public:
    MinStack() = default;

    void push(int val) {
        st.push(val);
        minSt.push(minSt.empty() ? val : min(val, minSt.top()));
    }

    void pop() {
        st.pop();
        minSt.pop();
    }

    int top() {
        return st.top();
    }

    int getMin() {
        return minSt.top();
    }
};
```
**C++ 知识点：**
- 辅助栈与主栈高度始终相等，相比在 `minSt` 中只压入严格变小的值，同步入栈弹出省去了重复值的计数逻辑。
- 使用 `minSt.empty() ? val : min(val, minSt.top())` 无需依赖 `INT_MAX` 哨兵，也不会引入多余元素。

### Python 代码
```python
class MinStack:
    def __init__(self) -> None:
        self.st: list[int] = []
        self.min_st: list[int] = []

    def push(self, val: int) -> None:
        self.st.append(val)
        cur_min = val if not self.min_st else min(val, self.min_st[-1])
        self.min_st.append(cur_min)

    def pop(self) -> None:
        self.st.pop()
        self.min_st.pop()

    def top(self) -> int:
        return self.st[-1]

    def getMin(self) -> int:
        return self.min_st[-1]
```
**Python 知识点：**
- 两个列表实例属性都在 `__init__` 中初始化，避免把可变列表写成类属性导致多个 `MinStack` 实例共享数据。
- `self.st[-1]` 与 `self.min_st[-1]` 以 O(1) 读取栈顶，不会像 `pop()` 那样移除元素。

## 字符串解码

**题目描述：** 给定编码字符串 `s`，编码规则为 `k[encoded_string]`，表示方括号内的字符串需要重复 `k` 次（保证括号与数字格式合法，支持多层嵌套）。请返回解码后的字符串。

**示例：** `s = "3[a2[c]]"`，输出 `"accaccacc"`。

**解题思路：**
1. 用栈保存每一层进入 `'['` 之前已经攒好的前缀字符串和该括号前的重复次数。
2. 扫描时遇到数字累加进 `num`，遇到字母追加到当前层字符串 `cur`；遇到 `'['` 就把 `(cur, num)` 压栈并重置二者。
3. 遇到 `']'` 时弹出栈顶的 `(prev, repeat)`，令 `cur = prev + cur * repeat` 接回上一层。

### C++ 代码
```cpp
class Solution {
public:
    string decodeString(string s) {
        stack<pair<string, int>> st;
        string cur;
        int num = 0;
        for (char c : s) {
            if (isdigit(static_cast<unsigned char>(c))) {
                num = num * 10 + (c - '0');
            } else if (c == '[') {
                st.emplace(std::move(cur), num);
                cur.clear();
                num = 0;
            } else if (c == ']') {
                auto [prev, repeat] = std::move(st.top());
                st.pop();
                for (int i = 0; i < repeat; ++i) prev += cur;
                cur = std::move(prev);
            } else {
                cur.push_back(c);
            }
        }
        return cur;
    }
};
```
**C++ 知识点：**
- `isdigit(static_cast<unsigned char>(c))` 先转成 `unsigned char` 再传入 `<cctype>` 函数，避免负值 `char` 触发未定义行为。
- 压栈与出栈时配合 `std::move` 转移 `string` 缓冲区，减少多层嵌套时的重复字符串拷贝；被移动后的 `cur` 随即通过 `cur.clear()` 重置。

### Python 代码
```python
class Solution:
    def decodeString(self, s: str) -> str:
        st: list[tuple[str, int]] = []
        cur: list[str] = []
        num = 0
        for ch in s:
            if ch.isdigit():
                num = num * 10 + int(ch)
            elif ch == "[":
                st.append(("".join(cur), num))
                cur.clear()
                num = 0
            elif ch == "]":
                prev, repeat = st.pop()
                cur = [prev + "".join(cur) * repeat]
            else:
                cur.append(ch)
        return "".join(cur)
```
**Python 知识点：**
- Python 支持字符串乘法 `"".join(cur) * repeat` 直接完成重复拼接，代码简洁且由底层一次分配内存。
- 当前层字符收集在列表 `cur` 中，遇到 `'['` 时才调用 `"".join(cur)` 定型入栈，避免逐字符 `+=` 产生多余中间字符串。

## 每日温度

**题目描述：** 给定每日气温数组 `temperatures`，返回一个等长数组 `answer`，其中 `answer[i]` 表示第 `i` 天之后需要等几天才会遇到更高温度；若之后不再升高，对应位置填 `0`。

**示例：** `temperatures = [73, 74, 75, 71, 69, 72, 76, 73]`，输出 `[1, 1, 4, 2, 1, 1, 0, 0]`。

**解题思路：**
1. 用单调栈保存尚未找到更高温度的天数下标，保持栈内下标对应的气温从栈底到栈顶非严格递减。
2. 遍历到第 `i` 天时，只要当前温度严格大于栈顶下标对应温度，就弹出栈顶 `idx` 并填好 `answer[idx] = i - idx`。
3. 将 `i` 入栈继续等待；遍历结束时留在栈里的下标默认值为 `0`。

### C++ 代码
```cpp
class Solution {
public:
    vector<int> dailyTemperatures(vector<int>& temperatures) {
        int n = temperatures.size();
        vector<int> ans(n, 0);
        stack<int> st;
        for (int i = 0; i < n; ++i) {
            while (!st.empty() && temperatures[i] > temperatures[st.top()]) {
                int idx = st.top();
                st.pop();
                ans[idx] = i - idx;
            }
            st.push(i);
        }
        return ans;
    }
};
```
**C++ 知识点：**
- 栈内存储的是下标 `i` 而非气温值，出栈时才能直接用 `i - idx` 计算天数差并写入 `ans[idx]`。
- 条件写成严格大于 `>`，气温相等的日子会继续留在栈里，不会误把相同温度当成升温。

### Python 代码
```python
class Solution:
    def dailyTemperatures(self, temperatures: list[int]) -> list[int]:
        ans = [0] * len(temperatures)
        st = []
        for i, t in enumerate(temperatures):
            while st and t > temperatures[st[-1]]:
                idx = st.pop()
                ans[idx] = i - idx
            st.append(i)
        return ans
```
**Python 知识点：**
- 初始化 `ans = [0] * len(temperatures)` 后，没有等到更高温度的天数自动保留 `0`，无需二次清栈。
- 每个下标最多入栈一次、出栈一次，虽然有嵌套 `while` 循环，整体时间复杂度仍为 O(n)。

## 柱状图中最大的矩形

**题目描述：** 给定非负整数数组 `heights`，表示柱状图中每个宽度为 `1` 的相邻柱子高度。请计算并返回柱状图中能够勾勒出的最大矩形面积。

**示例：** `heights = [2, 1, 5, 6, 2, 3]`，输出 `10`（由高度 `5` 和 `6` 的两根柱子组成，宽 `2`、高 `5`）。

**解题思路：**
1. 枚举每根柱子作为矩形高度时，矩形向左最多延伸到左侧第一个更矮柱子之后，向右最多延伸到右侧第一个更矮柱子之前。
2. 维护一个柱高单调递增的下标栈：遇到比栈顶矮的柱子 `i` 时，说明 `i` 就是栈顶柱子右侧第一个更矮位置，可以立即出栈结算面积。
3. 弹出后新的栈顶（若栈空则为 `-1`）就是左侧第一个更矮位置，宽度为 `i - left - 1`；末尾补一个虚拟高度 `0` 促使所有剩余柱子全部结算。

### C++ 代码
```cpp
class Solution {
public:
    int largestRectangleArea(vector<int>& heights) {
        int n = heights.size();
        stack<int> st;
        int ans = 0;
        for (int i = 0; i <= n; ++i) {
            int curH = i == n ? 0 : heights[i];
            while (!st.empty() && curH < heights[st.top()]) {
                int h = heights[st.top()];
                st.pop();
                int left = st.empty() ? -1 : st.top();
                ans = max(ans, h * (i - left - 1));
            }
            st.push(i);
        }
        return ans;
    }
};
```
**C++ 知识点：**
- 循环走到 `i == n` 时直接把 `curH` 视作 `0` 哨兵，既能清空栈内所有待结算柱子，又不需要通过 `heights.push_back(0)` 修改调用方传入的数组。
- 弹出高度 `h` 之后再读新的 `st.top()`，得到的才是 `h` 左侧第一个严格更矮（或等高边界之外）的柱子位置；当栈空时 `left = -1`，宽度恰好是 `i`。

### Python 代码
```python
class Solution:
    def largestRectangleArea(self, heights: list[int]) -> int:
        st = []
        ans = 0
        n = len(heights)
        for i in range(n + 1):
            cur_h = 0 if i == n else heights[i]
            while st and cur_h < heights[st[-1]]:
                h = heights[st.pop()]
                left = st[-1] if st else -1
                ans = max(ans, h * (i - left - 1))
            st.append(i)
        return ans
```
**Python 知识点：**
- 同样在 `i == n` 时用虚拟高度 `0` 触发收尾结算，既避免修改原列表 `heights`，又把所有矩形面积计算统一在同一个循环中。
- `st.pop()` 返回被弹出柱子的下标后，再用 `st[-1] if st else -1` 确定左边界，顺序不能颠倒。

## 数组中的第 K 个最大元素

**题目描述：** 给定整数数组 `nums` 和整数 `k`，返回数组排序后第 `k` 大的元素（按从大到小计数，相同的重复元素分别占用名次）。要求平均时间复杂度为 O(n)。

**示例：** `nums = [3, 2, 1, 5, 6, 4]`，`k = 2`，输出 `5`。

**解题思路：**
1. 第 `k` 大等价于升序排列后下标为 `target = n - k` 的元素。
2. 采用随机主元的三路快速选择：每轮从 `[l, r]` 随机选一个枢轴值，将区间原地划分为小于、等于、大于枢轴的三段 `[l, lt - 1]`、`[lt, gt]`、`[gt + 1, r]`。
3. 若 `target` 落在 `[lt, gt]` 之间直接返回；否则只进入包含 `target` 的左侧或右侧区间继续划分。

### C++ 代码
```cpp
class Solution {
public:
    int findKthLargest(vector<int>& nums, int k) {
        mt19937 rng(42);
        int n = nums.size();
        int target = n - k;
        int l = 0, r = n - 1;
        while (l <= r) {
            int pivot = nums[uniform_int_distribution<int>(l, r)(rng)];
            int lt = l, gt = r, i = l;
            while (i <= gt) {
                if (nums[i] < pivot) swap(nums[lt++], nums[i++]);
                else if (nums[i] > pivot) swap(nums[i], nums[gt--]);
                else ++i;
            }
            if (target < lt) r = lt - 1;
            else if (target > gt) l = gt + 1;
            else return nums[target];
        }
        return -1;
    }
};
```
**C++ 知识点：**
- 三路划分把等于 `pivot` 的重复元素聚在中间区间 `[lt, gt]` 并一次性跳过，配合随机主元，能避免在大量重复元素或已排序输入上退化成 O(n²)。
- 与 `nums[gt--]` 交换后不递增 `i`，因为从右端换回来的元素还没有检查过大小。

### Python 代码
```python
class Solution:
    def findKthLargest(self, nums: list[int], k: int) -> int:
        target = len(nums) - k
        l, r = 0, len(nums) - 1
        while l <= r:
            pivot = nums[random.randint(l, r)]
            lt, gt, i = l, r, l
            while i <= gt:
                if nums[i] < pivot:
                    nums[lt], nums[i] = nums[i], nums[lt]
                    lt += 1
                    i += 1
                elif nums[i] > pivot:
                    nums[i], nums[gt] = nums[gt], nums[i]
                    gt -= 1
                else:
                    i += 1
            if target < lt:
                r = lt - 1
            elif target > gt:
                l = gt + 1
            else:
                return nums[target]
        return -1
```
**Python 知识点：**
- `random.randint(l, r)` 包含两端点 `l` 和 `r`，在独立运行脚本时需提前 `import random`。
- 用迭代修改区间 `[l, r]` 代替递归快速选择，避免深层输入触发 Python 递归栈深度限制，额外空间严格为 O(1)。

## 前 K 个高频元素

**题目描述：** 给定非空整数数组 `nums` 和整数 `k`，请返回其中出现频率前 `k` 高的元素；返回结果顺序不限，要求时间复杂度优于 O(n log n)。

**示例：** `nums = [1, 1, 1, 2, 2, 3]`，`k = 2`，输出 `[1, 2]`。

**解题思路：**
1. 用哈希表统计每个数值的出现频次；单个数值的出现次数不可能超过数组长度 `n`。
2. 构造长度为 `n + 1` 的频次桶 `buckets`，把出现 `cnt` 次的数值放入 `buckets[cnt]`。
3. 从最高频次 `n` 向下扫描各桶，依次收集元素直到集齐 `k` 个即可。

### C++ 代码
```cpp
class Solution {
public:
    vector<int> topKFrequent(vector<int>& nums, int k) {
        int n = nums.size();
        unordered_map<int, int> freq;
        for (int x : nums) ++freq[x];
        vector<vector<int>> buckets(n + 1);
        for (const auto& [val, cnt] : freq) {
            buckets[cnt].push_back(val);
        }
        vector<int> ans;
        ans.reserve(k);
        for (int c = n; c >= 1 && static_cast<int>(ans.size()) < k; --c) {
            for (int val : buckets[c]) {
                ans.push_back(val);
                if (static_cast<int>(ans.size()) == k) break;
            }
        }
        return ans;
    }
};
```
**C++ 知识点：**
- 桶排序做法避开了排序或堆维护的 O(n log k) 开销，统计、分桶与倒序收集全部在 O(n) 时间内完成。
- 遍历哈希表时用 `const auto& [val, cnt]` 结构化绑定直接解包键值对，避免复制表项。

### Python 代码
```python
class Solution:
    def topKFrequent(self, nums: list[int], k: int) -> list[int]:
        freq = Counter(nums)
        buckets: list[list[int]] = [[] for _ in range(len(nums) + 1)]
        for val, cnt in freq.items():
            buckets[cnt].append(val)
        ans = []
        for c in range(len(nums), 0, -1):
            for val in buckets[c]:
                ans.append(val)
                if len(ans) == k:
                    return ans
        return ans
```
**Python 知识点：**
- `collections.Counter(nums)` 一次统计完频次；如果使用小根堆写法，也可以直接调用 `heapq.nlargest` 或维护大小为 `k` 的堆。
- 初始化桶列表必须用列表推导式 `[[] for _ in range(...)]`，确保每个频次对应独立的列表对象。

## 数据流的中位数

**题目描述：** 设计支持动态添加整数并随时查询当前所有元素中位数的数据结构 `MedianFinder`：包含 `addNum(num)` 和 `findMedian()` 两个操作。总数为偶数时中位数取中间两数的平均值。

**示例：** 依次 `addNum(1)`、`addNum(2)` 时 `findMedian()` 返回 `1.5`；再 `addNum(3)` 后返回 `2.0`。

**解题思路：**
1. 用对顶堆把数据分成左右两半：大顶堆 `maxHeap` 存较小的一半，小顶堆 `minHeap` 存较大的一半。
2. 始终维护两条不变式：`maxHeap` 中所有元素不大于 `minHeap` 中所有元素，且 `maxHeap` 大小等于 `minHeap` 大小或恰好比它多 `1`。
3. 插入新数时按与 `maxHeap` 堆顶的大小决定归属，若两侧元素数量失衡就向另一侧迁移一个堆顶；查询中位数直接取堆顶，耗时 O(1)。

### C++ 代码
```cpp
class MedianFinder {
    priority_queue<int> maxHeap;
    priority_queue<int, vector<int>, greater<int>> minHeap;
public:
    MedianFinder() = default;

    void addNum(int num) {
        if (maxHeap.empty() || num <= maxHeap.top()) {
            maxHeap.push(num);
            if (maxHeap.size() > minHeap.size() + 1) {
                minHeap.push(maxHeap.top());
                maxHeap.pop();
            }
        } else {
            minHeap.push(num);
            if (minHeap.size() > maxHeap.size()) {
                maxHeap.push(minHeap.top());
                minHeap.pop();
            }
        }
    }

    double findMedian() {
        if (maxHeap.size() > minHeap.size()) return maxHeap.top();
        return (maxHeap.top() + minHeap.top()) / 2.0;
    }
};
```
**C++ 知识点：**
- `priority_queue<int>` 默认是最大堆，而最小堆需要显式传入容器和比较器 `priority_queue<int, vector<int>, greater<int>>`。
- 两个 `size()` 均为无符号 `size_t`，平衡判定写 `maxHeap.size() > minHeap.size() + 1` 而非做减法 `maxHeap.size() - minHeap.size() > 1`，防止无符号下溢。

### Python 代码
```python
class MedianFinder:
    def __init__(self) -> None:
        self.max_heap: list[int] = []
        self.min_heap: list[int] = []

    def addNum(self, num: int) -> None:
        if not self.max_heap or num <= -self.max_heap[0]:
            heapq.heappush(self.max_heap, -num)
            if len(self.max_heap) > len(self.min_heap) + 1:
                heapq.heappush(self.min_heap, -heapq.heappop(self.max_heap))
        else:
            heapq.heappush(self.min_heap, num)
            if len(self.min_heap) > len(self.max_heap):
                heapq.heappush(self.max_heap, -heapq.heappop(self.min_heap))

    def findMedian(self) -> float:
        if len(self.max_heap) > len(self.min_heap):
            return float(-self.max_heap[0])
        return (-self.max_heap[0] + self.min_heap[0]) / 2.0
```
**Python 知识点：**
- `heapq` 只提供小根堆，因此存入 `max_heap` 的值统一取负号；读取或弹出时再取负还原原值。
- 当元素总数为奇数时，`max_heap` 总是多存一个元素，堆顶 `-self.max_heap[0]` 即为中位数。

## 买卖股票的最佳时机

**题目描述：** 给定每日股票价格数组 `prices`，最多只允许完成一次买入和一次卖出，且卖出必须在买入之后。请返回能获得的最大利润；若无法盈利则返回 `0`。

**示例：** `prices = [7, 1, 5, 3, 6, 4]`，输出 `5`（第 2 天价格 `1` 买入，第 5 天价格 `6` 卖出）。

**解题思路：**
1. 遍历每一天的价格，实时维护截至前一天为止出现过的最低买入价 `minPrice`。
2. 假设在第 `i` 天卖出，能取得的最大利润是 `prices[i] - minPrice`，用它更新全局最大利润。
3. 一次扫描即可完成，时间和空间复杂度分别为 O(n) 和 O(1)。

### C++ 代码
```cpp
class Solution {
public:
    int maxProfit(vector<int>& prices) {
        int minPrice = prices[0];
        int best = 0;
        for (int p : prices) {
            minPrice = min(minPrice, p);
            best = max(best, p - minPrice);
        }
        return best;
    }
};
```
**C++ 知识点：**
- 用 `prices[0]` 初始化 `minPrice`（题目保证数组非空），比依赖 `INT_MAX` 更直接；遍历时即使同一天先更新 `minPrice` 再算 `p - minPrice`，利润为 `0` 也不会大于已有最优值。
- 利润初值设为 `0`，当价格全程单调下降时自然返回 `0`（不交易）。

### Python 代码
```python
class Solution:
    def maxProfit(self, prices: list[int]) -> int:
        min_price = prices[0]
        best = 0
        for p in prices:
            if p < min_price:
                min_price = p
            elif p - min_price > best:
                best = p - min_price
        return best
```
**Python 知识点：**
- 用直接比较和分支赋值代替每步调用 `min`/`max`，在大规模输入上减少函数调用开销。
- 与 C++ 相同，遇到更低价格只需更新 `min_price`，无需再检查当日利润是否更大。

## 跳跃游戏

**题目描述：** 给定非负整数数组 `nums`，初始位于下标 `0`，`nums[i]` 表示你在位置 `i` 最多可以向右跳跃的步数。请判断是否能够到达最后一个下标。

**示例：** `nums = [2, 3, 1, 1, 4]` 输出 `true`；`nums = [3, 2, 1, 0, 4]` 输出 `false`。

**解题思路：**
1. 维护当前能到达的最远下标 `reach`，初始为 `0`。
2. 从左到右遍历每个下标 `i`：若 `i > reach`，说明已经无法走到当前位置，直接返回 `false`。
3. 否则更新 `reach = max(reach, i + nums[i])`；顺利遍历完所有位置即说明可达终点。

### C++ 代码
```cpp
class Solution {
public:
    bool canJump(vector<int>& nums) {
        int n = nums.size();
        int reach = 0;
        for (int i = 0; i < n; ++i) {
            if (i > reach) return false;
            reach = max(reach, i + nums[i]);
            if (reach >= n - 1) return true;
        }
        return true;
    }
};
```
**C++ 知识点：**
- 循环内加上 `reach >= n - 1` 即可提前返回，不必等到数组末尾才结束遍历。
- 贪心只记录最远可达边界而非每个位置是否可达，空间复杂度降到 O(1)。

### Python 代码
```python
class Solution:
    def canJump(self, nums: list[int]) -> bool:
        reach = 0
        last = len(nums) - 1
        for i, step in enumerate(nums):
            if i > reach:
                return False
            reach = max(reach, i + step)
            if reach >= last:
                return True
        return True
```
**Python 知识点：**
- `enumerate(nums)` 同时取得位置 `i` 和步长 `step`，写法紧凑且避免二次索引。
- 单元素数组时 `last == 0`、`reach == 0`，第一轮即满足 `reach >= last` 并返回 `True`。

## 跳跃游戏 II

**题目描述：** 给定非负整数数组 `nums`，初始位于下标 `0`，`nums[i]` 为在位置 `i` 的最大跳跃步数，题目保证一定能到达最后一个下标。请返回到达最后一个下标所需的最少跳跃次数。

**示例：** `nums = [2, 3, 1, 1, 4]`，输出 `2`（先跳 `1` 步到下标 `1`，再跳 `3` 步到达终点）。

**解题思路：**
1. 把每一跳能覆盖到的最远边界记为 `curEnd`，并在扫描当前区间时同步记录下一步能到达的最远位置 `farthest`。
2. 遍历下标从 `0` 到 `n - 2`（不访问最后一个位置，避免到达终点后再多计一跳）。
3. 每当扫描到 `curEnd` 时，必须跳出新的一步：将跳跃次数加一，并把 `curEnd` 更新为 `farthest`。

### C++ 代码
```cpp
class Solution {
public:
    int jump(vector<int>& nums) {
        int n = nums.size();
        int steps = 0, curEnd = 0, farthest = 0;
        for (int i = 0; i < n - 1; ++i) {
            farthest = max(farthest, i + nums[i]);
            if (i == curEnd) {
                ++steps;
                curEnd = farthest;
            }
        }
        return steps;
    }
};
```
**C++ 知识点：**
- 循环条件只走到 `i < n - 1` 是关键细节：若走到 `n - 1` 且终点刚好是上一跳的边界 `curEnd`，会错误多加一步。
- 在数组长度为 `1` 时循环零次执行，直接返回 `0` 步，符合起点即终点的场景。

### Python 代码
```python
class Solution:
    def jump(self, nums: list[int]) -> int:
        steps = 0
        cur_end = 0
        farthest = 0
        for i in range(len(nums) - 1):
            farthest = max(farthest, i + nums[i])
            if i == cur_end:
                steps += 1
                cur_end = farthest
        return steps
```
**Python 知识点：**
- `range(len(nums) - 1)` 自动在 `len(nums) == 1` 时为空范围，无需额外特判单元素输入。
- 这种按层推进边界的贪心等价于隐式 BFS 求最短路径，但不需要队列和访问数组。

## 划分字母区间

**题目描述：** 给定仅包含小写英文字母的字符串 `s`，请将它尽可能多地划分为若干连续片段，使得同一个字母最多只出现在一个片段中。按顺序返回每个片段的长度列表。

**示例：** `s = "ababcbacadefegdehijhklij"`，输出 `[9, 7, 8]`。

**解题思路：**
1. 先遍历一遍字符串，记录每个字母最后一次出现的下标 `last[c]`。
2. 再次从左向右扫描，用 `end` 维护当前片段内所有已出现字母最远的结束位置。
3. 当当前下标 `i` 恰好等于 `end` 时，说明当前片段中所有字母在后面都不再出现，可以立即切分并记录长度 `end - start + 1`。

### C++ 代码
```cpp
class Solution {
public:
    vector<int> partitionLabels(string s) {
        array<int, 26> last{};
        int n = s.size();
        for (int i = 0; i < n; ++i) {
            last[s[i] - 'a'] = i;
        }
        vector<int> ans;
        int start = 0, end = 0;
        for (int i = 0; i < n; ++i) {
            end = max(end, last[s[i] - 'a']);
            if (i == end) {
                ans.push_back(end - start + 1);
                start = i + 1;
            }
        }
        return ans;
    }
};
```
**C++ 知识点：**
- 使用定长数组 `array<int, 26>` 记录末次下标，访问是直接寻址且空间固定为 26 个整数。
- `i == end` 时片段恰好闭合，随后更新 `start = i + 1` 作为下一个片段的起点。

### Python 代码
```python
class Solution:
    def partitionLabels(self, s: str) -> list[int]:
        last = {ch: i for i, ch in enumerate(s)}
        ans = []
        start = end = 0
        for i, ch in enumerate(s):
            end = max(end, last[ch])
            if i == end:
                ans.append(end - start + 1)
                start = i + 1
        return ans
```
**Python 知识点：**
- 字典推导式 `{ch: i for i, ch in enumerate(s)}` 会按顺序覆盖重复键，最终自动保留每个字符的最后一次下标。
- 第二趟扫描无需切片字符串，只靠整型指针 `start` 和 `end` 计算片段长度。

## 爬楼梯

**题目描述：** 假设正在爬楼梯，需要 `n` 阶才能到达楼顶。每次可以爬 `1` 或 `2` 个台阶，返回有多少种不同的方法爬到楼顶。

**示例：** `n = 3`，输出 `3`（`1+1+1`、`1+2`、`2+1`）。

**解题思路：**
1. 到达第 `i` 阶的最后一步只能来自第 `i - 1` 阶（爬 1 阶）或第 `i - 2` 阶（爬 2 阶），因此状态转移为 `dp[i] = dp[i - 1] + dp[i - 2]`。
2. 边界条件为 `dp[0] = 1`、`dp[1] = 1`。
3. 当前状态只依赖前两项，只需用两个滚动变量迭代即可将空间降为 O(1)。

### C++ 代码
```cpp
class Solution {
public:
    int climbStairs(int n) {
        int prev2 = 1, prev1 = 1;
        for (int i = 2; i <= n; ++i) {
            int cur = prev1 + prev2;
            prev2 = prev1;
            prev1 = cur;
        }
        return prev1;
    }
};
```
**C++ 知识点：**
- `prev2`、`prev1` 初值都设为 `1`，在 `n = 1` 时循环零次执行并正确返回 `1`。
- 滚动变量让额外空间保持 O(1)，避免分配长度为 `n + 1` 的 `vector`。

### Python 代码
```python
class Solution:
    def climbStairs(self, n: int) -> int:
        prev2, prev1 = 1, 1
        for _ in range(2, n + 1):
            prev2, prev1 = prev1, prev1 + prev2
        return prev1
```
**Python 知识点：**
- 多目标赋值 `prev2, prev1 = prev1, prev1 + prev2` 先求出右侧两个旧值再同步写入，省去临时变量 `cur`。
- Python 整数没有定长溢出限制，即使 `n` 较大也能精确输出方法总数。

## 杨辉三角

**题目描述：** 给定正整数 `numRows`，生成杨辉三角的前 `numRows` 行。在杨辉三角中，每行首尾元素均为 `1`，其余每个元素等于上一行左右两个相邻元素之和。

**示例：** `numRows = 5`，输出 `[[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1]]`。

**解题思路：**
1. 第 `i` 行（从 `0` 开始计数）共有 `i + 1` 个元素，先全部初始化为 `1`。
2. 对内部列下标 `j` 从 `1` 到 `i - 1`，令 `row[j] = ans[i - 1][j - 1] + ans[i - 1][j]`。
3. 逐行计算并追加到结果中；第 `0` 行和第 `1` 行的内部循环自动跳过。

### C++ 代码
```cpp
class Solution {
public:
    vector<vector<int>> generate(int numRows) {
        vector<vector<int>> ans(numRows);
        for (int i = 0; i < numRows; ++i) {
            ans[i].assign(i + 1, 1);
            for (int j = 1; j < i; ++j) {
                ans[i][j] = ans[i - 1][j - 1] + ans[i - 1][j];
            }
        }
        return ans;
    }
};
```
**C++ 知识点：**
- 外层先预分配 `numRows` 个空向量，再用 `ans[i].assign(i + 1, 1)` 一次性分配行大小并填满 `1`，减少反复 `push_back` 的扩容开销。
- 内层循环条件 `j < i` 既保证了首尾保持 `1`，又保证 `i >= 2` 时才访问 `ans[i - 1]`，不会越界。

### Python 代码
```python
class Solution:
    def generate(self, numRows: int) -> list[list[int]]:
        ans = []
        for i in range(numRows):
            row = [1] * (i + 1)
            for j in range(1, i):
                row[j] = ans[i - 1][j - 1] + ans[i - 1][j]
            ans.append(row)
        return ans
```
**Python 知识点：**
- 每行通过 `[1] * (i + 1)` 新建一个独立列表，因为整数不可变且每轮都会创建新列表对象，不存在共享引用问题。
- 当 `i` 为 `0` 或 `1` 时 `range(1, i)` 为空区间，首尾保持 `1` 后直接追加进 `ans`。

## 打家劫舍

**题目描述：** 给定代表沿街房屋金额的非负整数数组 `nums`，如果连续窃取两间相邻的房屋会触发报警，请计算在不触动警报的前提下能够窃取到的最高总金额。

**示例：** `nums = [2, 7, 9, 3, 1]`，输出 `12`（偷取第 1、3、5 间：`2 + 9 + 1 = 12`）。

**解题思路：**
1. 定义 `dp[i]` 为考虑前 `i` 间房屋能获得的最高金额：不偷当前屋则是 `dp[i - 1]`，偷当前屋则是 `dp[i - 2] + nums[i]`。
2. 状态转移为 `dp[i] = max(dp[i - 1], dp[i - 2] + nums[i])`。
3. 每次只用到前两个状态，用两个滚动变量迭代即可在 O(1) 额外空间内完成。

### C++ 代码
```cpp
class Solution {
public:
    int rob(vector<int>& nums) {
        int prev2 = 0, prev1 = 0;
        for (int x : nums) {
            int cur = max(prev1, prev2 + x);
            prev2 = prev1;
            prev1 = cur;
        }
        return prev1;
    }
};
```
**C++ 知识点：**
- 将 `prev2` 和 `prev1` 都初始化为 `0`，可以把空数组、单元素和两元素边界全部统一进同一段循环里。
- 范围 `for (int x : nums)` 按值读取金额，不修改原数组。

### Python 代码
```python
class Solution:
    def rob(self, nums: list[int]) -> int:
        prev2 = prev1 = 0
        for x in nums:
            prev2, prev1 = prev1, max(prev1, prev2 + x)
        return prev1
```
**Python 知识点：**
- 单行滚动更新 `prev2, prev1 = prev1, max(prev1, prev2 + x)` 利用右侧先求值的语义安全覆盖上一轮状态。
- 所有金额累加都在整型范围内线性推进，额外空间为 O(1)。

## 完全平方数

**题目描述：** 给定正整数 `n`，返回和为 `n` 的完全平方数的最少数量。完全平方数是可以写成某个整数平方的正整数（如 `1`、`4`、`9`、`16`）。

**示例：** `n = 12`，输出 `3`（`12 = 4 + 4 + 4`）。

**解题思路：**
1. 把每个完全平方数 `j * j` 看作面额无限的硬币，问题等价于凑出总和 `n` 所需的最少硬币数。
2. 定义 `dp[i]` 为组成和 `i` 所需的最少完全平方数个数，初始化 `dp[0] = 0`，其余为一个大于 `n` 的上界值（如 `n + 1`）。
3. 从 `1` 到 `n` 枚举每个和 `i`，内层枚举满足 `j * j <= i` 的 `j`，更新 `dp[i] = min(dp[i], dp[i - j * j] + 1)`。

### C++ 代码
```cpp
class Solution {
public:
    int numSquares(int n) {
        vector<int> dp(n + 1, n + 1);
        dp[0] = 0;
        for (int i = 1; i <= n; ++i) {
            for (int j = 1; j * j <= i; ++j) {
                dp[i] = min(dp[i], dp[i - j * j] + 1);
            }
        }
        return dp[n];
    }
};
```
**C++ 知识点：**
- 使用 `n + 1`（全由 `1` 组成最多需要 `n` 个）作为无穷大初值，加 `1` 时不会像 `INT_MAX + 1` 那样触发有符号溢出。
- 判定条件写成 `j * j <= i` 避免浮点开方函数 `sqrt` 可能带来的精度误差；题目保证 `n <= 10^4`，`j * j` 不会溢出 `int`。

### Python 代码
```python
class Solution:
    def numSquares(self, n: int) -> int:
        dp = [n + 1] * (n + 1)
        dp[0] = 0
        for i in range(1, n + 1):
            j = 1
            while j * j <= i:
                dp[i] = min(dp[i], dp[i - j * j] + 1)
                j += 1
        return dp[n]
```
**Python 知识点：**
- `[n + 1] * (n + 1)` 用不可变整数初始化一维状态数组，总时间复杂度为 O(n√n)。
- 因为 `1` 本身就是完全平方数，任何正整数 `n` 都有解，因此最终 `dp[n]` 一定不超过 `n`。

## 零钱兑换

**题目描述：** 给定不同面额的整数数组 `coins` 和非负整数 `amount`，返回凑成总金额 `amount` 所需的最少硬币个数，每种硬币数量无限。如果无法凑出该金额，返回 `-1`。

**示例：** `coins = [1, 2, 5]`，`amount = 11`，输出 `3`（`5 + 5 + 1 = 11`）。

**解题思路：**
1. 这是典型的完全背包求最小值问题：定义 `dp[x]` 为凑出金额 `x` 所需的最少硬币数。
2. 初始化 `dp[0] = 0`，其余位置设为不可能到达的上界 `amount + 1`。
3. 遍历每种硬币 `coin`，内层将金额 `x` 从 `coin` 正序枚举到 `amount`（正序代表同一种硬币可重复使用），更新 `dp[x] = min(dp[x], dp[x - coin] + 1)`。

### C++ 代码
```cpp
class Solution {
public:
    int coinChange(vector<int>& coins, int amount) {
        vector<int> dp(amount + 1, amount + 1);
        dp[0] = 0;
        for (int coin : coins) {
            for (int x = coin; x <= amount; ++x) {
                dp[x] = min(dp[x], dp[x - coin] + 1);
            }
        }
        return dp[amount] > amount ? -1 : dp[amount];
    }
};
```
**C++ 知识点：**
- 用 `amount + 1` 作为不可达标记，即便全用面额 `1` 的硬币也最多需要 `amount` 枚，因此 `dp[x - coin] + 1` 绝对安全、不会溢出。
- 完全背包一维优化时，内层循环必须从 `coin` **正序**增长到 `amount`，才能允许一枚硬币被选用多次。

### Python 代码
```python
class Solution:
    def coinChange(self, coins: list[int], amount: int) -> int:
        dp = [amount + 1] * (amount + 1)
        dp[0] = 0
        for coin in coins:
            for x in range(coin, amount + 1):
                if dp[x - coin] + 1 < dp[x]:
                    dp[x] = dp[x - coin] + 1
        return -1 if dp[amount] > amount else dp[amount]
```
**Python 知识点：**
- 当 `coin > amount` 时 `range(coin, amount + 1)` 为空范围，循环自动跳过，不会越界或破坏 `dp[0]`。
- 若 `amount == 0`，所有循环体都不执行直接返回 `dp[0] = 0`。

## 单词拆分

**题目描述：** 给定非空字符串 `s` 和字符串列表 `wordDict`，判断是否可以将 `s` 拆分为一个或多个在 `wordDict` 中出现的单词。字典中的单词可以重复使用。

**示例：** `s = "leetcode"`，`wordDict = ["leet", "code"]`，输出 `true`。

**解题思路：**
1. 把 `wordDict` 放入哈希集合并记录最长单词长度 `maxLen`，以便 O(1) 判断任意子串是否在字典中且限制枚举长度。
2. 定义 `dp[i]` 表示前缀 `s[0..i - 1]` 能否被成功拆分，初始 `dp[0] = true`。
3. 枚举结尾位置 `i` 及后缀长度 `len`（不超过 `min(i, maxLen)`）：只要 `dp[i - len]` 为真且最后一段子串在字典中，就置 `dp[i] = true` 并立即跳出内层循环。

### C++ 代码
```cpp
class Solution {
public:
    bool wordBreak(string s, vector<string>& wordDict) {
        unordered_set<string_view> dict;
        int maxLen = 0;
        for (const string& w : wordDict) {
            dict.insert(w);
            maxLen = max(maxLen, static_cast<int>(w.size()));
        }
        int n = s.size();
        vector<bool> dp(n + 1, false);
        dp[0] = true;
        string_view sv(s);
        for (int i = 1; i <= n; ++i) {
            for (int len = 1; len <= maxLen && len <= i; ++len) {
                if (dp[i - len] && dict.contains(sv.substr(i - len, len))) {
                    dp[i] = true;
                    break;
                }
            }
        }
        return dp[n];
    }
};
```
**C++ 知识点：**
- 使用 `std::string_view` 作为集合键和 `sv.substr(...)` 视图切片，全程不分配临时 `string` 对象；集合元素指向传入的 `wordDict`，在函数执行期间生命周期有效。
- `unordered_set::contains` 为 C++20 特性；配合 `maxLen` 上界，内层最多检查字典最长单词长度次。

### Python 代码
```python
class Solution:
    def wordBreak(self, s: str, wordDict: list[str]) -> bool:
        word_set = set(wordDict)
        max_len = max((len(w) for w in word_set), default=0)
        n = len(s)
        dp = [False] * (n + 1)
        dp[0] = True
        for i in range(1, n + 1):
            for length in range(1, min(i, max_len) + 1):
                if dp[i - length] and s[i - length : i] in word_set:
                    dp[i] = True
                    break
        return dp[n]
```
**Python 知识点：**
- 先用 `set(wordDict)` 去重并让成员查询降为平均 O(1)；`max(..., default=0)` 也能安全应对空字典输入。
- 一旦某个 `length` 让 `dp[i]` 成立就立即 `break`，避免多余的字符串切片。

## 最长递增子序列

**题目描述：** 给定整数数组 `nums`，返回其中最长严格递增子序列（LIS）的长度。子序列不要求在原数组中连续，但必须保持相对先后顺序。

**示例：** `nums = [10, 9, 2, 5, 3, 7, 101, 18]`，输出 `4`（对应子序列 `[2, 3, 7, 101]`）。

**解题思路：**
1. 维护数组 `tails`，其中 `tails[k]` 记录目前已知长度为 `k + 1` 的严格递增子序列中最小的结尾元素；可以证明 `tails` 始终严格递增。
2. 遍历每个数 `x`，在 `tails` 中二分查找第一个大于或等于 `x` 的位置。
3. 若该位置存在，用 `x` 替换它以降低对应长度的结尾门限；若 `x` 大于 `tails` 所有元素，就追加到末尾使最长长度加一。

### C++ 代码
```cpp
class Solution {
public:
    int lengthOfLIS(vector<int>& nums) {
        vector<int> tails;
        for (int x : nums) {
            auto it = lower_bound(tails.begin(), tails.end(), x);
            if (it == tails.end()) tails.push_back(x);
            else *it = x;
        }
        return tails.size();
    }
};
```
**C++ 知识点：**
- `std::lower_bound` 找的是第一个 `>= x` 的元素；对于严格递增序列必须替换第一个 `>= x` 的位置（若求非递减子序列才换用 `upper_bound`）。
- 算法时间复杂度为 O(n log n)；`tails` 最终保存的长度准确，但数组内容本身未必是一条真实合法的子序列。

### Python 代码
```python
class Solution:
    def lengthOfLIS(self, nums: list[int]) -> int:
        tails = []
        for x in nums:
            idx = bisect.bisect_left(tails, x)
            if idx == len(tails):
                tails.append(x)
            else:
                tails[idx] = x
        return len(tails)
```
**Python 知识点：**
- `bisect.bisect_left` 底层使用 C 实现的二分查找，查找第一个 `>= x` 的插入下标；独立运行需先 `import bisect`。
- 每轮只维护并修改单个列表 `tails`，不需要 O(n²) 的双重循环状态表。

## 乘积最大子数组

**题目描述：** 给定整数数组 `nums`，请找出数组中乘积最大的非空连续子数组，并返回该乘积。数组可包含正数、负数和 `0`。

**示例：** `nums = [2, 3, -2, 4]`，输出 `6`（对应子数组 `[2, 3]`）。

**解题思路：**
1. 乘法中遇到负数会使最大值与最小值互换，因此以当前位置结尾的子数组必须同时维护最大乘积 `curMax` 和最小乘积 `curMin`。
2. 扫描到元素 `x` 时，若 `x < 0` 先交换 `curMax` 与 `curMin`，确保乘上负数后的大小方向正确。
3. 再更新 `curMax = max(x, curMax * x)` 与 `curMin = min(x, curMin * x)`，并同步刷新全局答案。

### C++ 代码
```cpp
class Solution {
public:
    int maxProduct(vector<int>& nums) {
        long long curMax = nums[0], curMin = nums[0], ans = nums[0];
        for (size_t i = 1; i < nums.size(); ++i) {
            long long x = nums[i];
            if (x < 0) swap(curMax, curMin);
            curMax = max(x, curMax * x);
            curMin = min(x, curMin * x);
            ans = max(ans, curMax);
        }
        return static_cast<int>(ans);
    }
};
```
**C++ 知识点：**
- 使用 `long long` 保存中间乘积，避免某些包含连续负数的中途状态超出 32 位 `int` 范围后触发有符号溢出。
- 遇到 `0` 时，`curMax` 和 `curMin` 都会与 `0` 归零；下一轮 `max(x, 0)` 会自然从下一个元素重新开始计算。

### Python 代码
```python
class Solution:
    def maxProduct(self, nums: list[int]) -> int:
        cur_max = cur_min = ans = nums[0]
        for x in nums[1:]:
            if x < 0:
                cur_max, cur_min = cur_min, cur_max
            cur_max = max(x, cur_max * x)
            cur_min = min(x, cur_min * x)
            ans = max(ans, cur_max)
        return ans
```
**Python 知识点：**
- `cur_max, cur_min = cur_min, cur_max` 直接完成交换；若不先交换，就必须暂存旧 `cur_max` 才能正确更新 `cur_min`。
- Python 整数任意精度，无需担心中间子数组乘积在符号翻转前短暂变大。

## 分割等和子集

**题目描述：** 给定仅包含正整数的非空数组 `nums`，判断是否可以将该数组分割成两个子集，使得两个子集的元素和相等。

**示例：** `nums = [1, 5, 11, 5]`，输出 `true`（可拆分为 `[1, 5, 5]` 与 `[11]`）。

**解题思路：**
1. 若总和 `sum` 为奇数，不可能平分，直接返回 `false`；否则问题转化为能否从数组中挑出若干元素，使它们的和恰好等于 `target = sum / 2`。
2. 这是一个 0-1 背包可行性判定：用布尔数组 `dp[j]` 表示能否凑出和 `j`，初始 `dp[0] = true`。
3. 遍历每个数 `x`，内层将容量 `j` 从 `target` **倒序**枚举到 `x`，更新 `dp[j] = dp[j] || dp[j - x]`。

### C++ 代码
```cpp
class Solution {
public:
    bool canPartition(vector<int>& nums) {
        int sum = accumulate(nums.begin(), nums.end(), 0);
        if (sum % 2 == 1) return false;
        int target = sum / 2;
        vector<bool> dp(target + 1, false);
        dp[0] = true;
        for (int x : nums) {
            if (x > target) return false;
            for (int j = target; j >= x; --j) {
                dp[j] = dp[j] || dp[j - x];
            }
            if (dp[target]) return true;
        }
        return dp[target];
    }
};
```
**C++ 知识点：**
- 0-1 背包压缩为一维数组时内层必须**倒序**枚举 `j`，防止同一个元素 `x` 在同一轮内被重复叠加多次。
- `if (x > target) return false;` 提前排除单个元素已超出一半总和的无解情况；一旦 `dp[target]` 成真也可立即早停。

### Python 代码
```python
class Solution:
    def canPartition(self, nums: list[int]) -> bool:
        total = sum(nums)
        if total % 2 == 1:
            return False
        target = total // 2
        dp = [False] * (target + 1)
        dp[0] = True
        for x in nums:
            if x > target:
                return False
            for j in range(target, x - 1, -1):
                if dp[j - x]:
                    dp[j] = True
            if dp[target]:
                return True
        return dp[target]
```
**Python 知识点：**
- `range(target, x - 1, -1)` 闭区间包含 `x`、不含 `x - 1`，保证从大到小更新到 `j = x`。
- 只有 `dp[j - x]` 为真时才写入 `dp[j] = True`，比每轮做布尔或运算更直观。

## 最长有效括号

**题目描述：** 给定只包含 `'('` 和 `')'` 的字符串 `s`，找出并返回格式正确且连续的最长有效括号子串的长度。

**示例：** `s = ")()())"`，输出 `4`（对应子串 `"()()"`）。

**解题思路：**
1. 用栈保存下标，并在栈底预置一个“最后一个未匹配右括号的下标”作为边界哨兵，初始为 `-1`。
2. 遇到 `'('` 就将当前下标入栈；遇到 `')'` 先弹出栈顶尝试配对。
3. 弹出后若栈变空，说明这个右括号没有左括号可配，把它自己作为新的边界哨兵入栈；否则用当前下标减去新栈顶下标更新最大长度。

### C++ 代码
```cpp
class Solution {
public:
    int longestValidParentheses(string s) {
        stack<int> st;
        st.push(-1);
        int n = s.size();
        int ans = 0;
        for (int i = 0; i < n; ++i) {
            if (s[i] == '(') {
                st.push(i);
            } else {
                st.pop();
                if (st.empty()) {
                    st.push(i);
                } else {
                    ans = max(ans, i - st.top());
                }
            }
        }
        return ans;
    }
};
```
**C++ 知识点：**
- 栈底始终保留一个无法匹配的边界下标（初始 `-1` 或最近一个未匹配的 `')'` 下标），使得任意一段完整匹配后都能直接用 `i - st.top()` 算出长度。
- 每次遇到 `')'` 都会先 `pop()`，再根据栈是否空决定是“补新哨兵”还是“算长度”，避免把未匹配的右括号和旧边界混在一起。

### Python 代码
```python
class Solution:
    def longestValidParentheses(self, s: str) -> int:
        st = [-1]
        ans = 0
        for i, ch in enumerate(s):
            if ch == "(":
                st.append(i)
            else:
                st.pop()
                if not st:
                    st.append(i)
                else:
                    ans = max(ans, i - st[-1])
        return ans
```
**Python 知识点：**
- 列表 `st = [-1]` 兼顾栈与哨兵边界，空字符串时循环不执行，直接返回 `0`。
- 每个下标至多入栈一次、出栈一次，时间和空间复杂度均为 O(n)。

## 不同路径

**题目描述：** 机器人位于 `m × n` 网格的左上角，每次只能向下或向右移动一步。请计算它到达网格右下角共有多少条不同路径。

**示例：** `m = 3`，`n = 7`，输出 `28`。

**解题思路：**
1. 到达格子 `(i, j)` 只能来自上方 `(i - 1, j)` 或左方 `(i, j - 1)`，状态转移为 `dp[i][j] = dp[i - 1][j] + dp[i][j - 1]`。
2. 第一行和第一列全只有 `1` 条路径。
3. 使用一维滚动数组 `dp[n]` 全部初始化为 `1`（对应第 0 行），随后每行从左向右原地累加 `dp[j] += dp[j - 1]`。

### C++ 代码
```cpp
class Solution {
public:
    int uniquePaths(int m, int n) {
        vector<int> dp(n, 1);
        for (int i = 1; i < m; ++i) {
            for (int j = 1; j < n; ++j) {
                dp[j] += dp[j - 1];
            }
        }
        return dp[n - 1];
    }
};
```
**C++ 知识点：**
- 内层从 `j = 1` 到 `n - 1` 正序更新时，等号右侧的 `dp[j]` 还是上一行的旧值，而 `dp[j - 1]` 已经是当前行刚算出的左侧值。
- `dp[0]` 在所有行始终保持 `1`，恰好对应第一列只有向下走一条路径的边界。

### Python 代码
```python
class Solution:
    def uniquePaths(self, m: int, n: int) -> int:
        dp = [1] * n
        for _ in range(1, m):
            for j in range(1, n):
                dp[j] += dp[j - 1]
        return dp[-1]
```
**Python 知识点：**
- 当 `m == 1` 或 `n == 1` 时内层循环不会修改列表，直接返回 `dp[-1] = 1`。
- 空间复杂度由二维 O(mn) 降到一维 O(n)（如果按 `min(m, n)` 选滚动方向还可进一步降到 O(min(m, n))）。

## 最小路径和

**题目描述：** 给定包含非负整数的 `m × n` 网格 `grid`，找出一条从左上角到右下角的路径，使路径上所有数字总和最小。每次只能向下或向右移动一步。

**示例：** `grid = [[1, 3, 1], [1, 5, 1], [4, 2, 1]]`，输出 `7`（路径为 `1 → 3 → 1 → 1 → 1`）。

**解题思路：**
1. 状态转移为 `dp[i][j] = min(dp[i - 1][j], dp[i][j - 1]) + grid[i][j]`。
2. 用一维数组 `dp[n]` 滚动：先累加第 0 行的前缀和作为初值。
3. 随后逐行处理第 `i` 行：先更新最左列 `dp[0] += grid[i][0]`，再从 `j = 1` 向右更新 `dp[j] = min(dp[j], dp[j - 1]) + grid[i][j]`。

### C++ 代码
```cpp
class Solution {
public:
    int minPathSum(vector<vector<int>>& grid) {
        int m = grid.size(), n = grid[0].size();
        vector<int> dp(n, 0);
        dp[0] = grid[0][0];
        for (int j = 1; j < n; ++j) dp[j] = dp[j - 1] + grid[0][j];
        for (int i = 1; i < m; ++i) {
            dp[0] += grid[i][0];
            for (int j = 1; j < n; ++j) {
                dp[j] = min(dp[j], dp[j - 1]) + grid[i][j];
            }
        }
        return dp[n - 1];
    }
};
```
**C++ 知识点：**
- 与原地改写 `grid` 相比，独立使用一维数组 `dp` 不会污染调用方传入的矩阵，额外空间也只有 O(n)。
- 首行和每行第 0 列分别只有唯一前驱（左侧或上方），单独处理后内部列就能直接复用同一条转移式。

### Python 代码
```python
class Solution:
    def minPathSum(self, grid: list[list[int]]) -> int:
        m, n = len(grid), len(grid[0])
        dp = [0] * n
        dp[0] = grid[0][0]
        for j in range(1, n):
            dp[j] = dp[j - 1] + grid[0][j]
        for i in range(1, m):
            dp[0] += grid[i][0]
            for j in range(1, n):
                dp[j] = min(dp[j], dp[j - 1]) + grid[i][j]
        return dp[-1]
```
**Python 知识点：**
- 内层更新前 `dp[j]` 仍存储上一行同列结果，`dp[j - 1]` 则是当前行前一列结果，因此正序遍历即可安全就地滚动。
- 对于 `1 × 1` 网格，`range(1, 1)` 均为空范围，函数直接返回 `dp[-1] = grid[0][0]`。

## 最长回文子串

**题目描述：** 给定非空字符串 `s`，找出并返回 `s` 中最长的回文子串；如果存在多个相同最大长度的回文子串，返回其中任意一个。

**示例：** `s = "babad"`，输出 `"bab"`（`"aba"` 同样有效）。

**解题思路：**
1. 回文串必然关于中心对称：奇数长度以单个字符为中心，偶数长度以两个相邻字符的间隙为中心。
2. 对每个下标 `i`，分别从 `(i, i)` 和 `(i, i + 1)` 向左右两侧同时扩展，直到越界或字符不等。
3. 当扩展停止时，合法回文区间为 `(l + 1, r - 1)`，长度为 `r - l - 1`，用它更新最长子串起点与长度。

### C++ 代码
```cpp
class Solution {
public:
    string longestPalindrome(string s) {
        int n = s.size();
        int bestStart = 0, bestLen = 1;
        auto expand = [&](int l, int r) {
            while (l >= 0 && r < n && s[l] == s[r]) {
                --l;
                ++r;
            }
            int len = r - l - 1;
            if (len > bestLen) {
                bestLen = len;
                bestStart = l + 1;
            }
        };
        for (int i = 0; i < n; ++i) {
            expand(i, i);
            expand(i, i + 1);
        }
        return s.substr(bestStart, bestLen);
    }
};
```
**C++ 知识点：**
- 中心扩展只需记录 `bestStart` 和 `bestLen`，最后调用一次 `s.substr(bestStart, bestLen)` 截取，避免每次发现更长回文都生成新字符串。
- 相比二维区间 DP，中心扩展把额外空间从 O(n²) 降到了 O(1)。

### Python 代码
```python
class Solution:
    def longestPalindrome(self, s: str) -> str:
        n = len(s)
        best_start, best_len = 0, 1

        def expand(l: int, r: int) -> None:
            nonlocal best_start, best_len
            while l >= 0 and r < n and s[l] == s[r]:
                l -= 1
                r += 1
            length = r - l - 1
            if length > best_len:
                best_len = length
                best_start = l + 1

        for i in range(n):
            expand(i, i)
            expand(i, i + 1)
        return s[best_start : best_start + best_len]
```
**Python 知识点：**
- 嵌套函数 `expand` 修改外层整型变量 `best_start`、`best_len` 前必须声明 `nonlocal`，否则会在局部作用域创建同名新变量。
- 当字符不相等退出循环后，`l` 和 `r` 都多走了一步，所以真实长度是 `r - l - 1` 而非 `r - l + 1`。

## 最长公共子序列

**题目描述：** 给定两个字符串 `text1` 和 `text2`，返回它们最长公共子序列（LCS）的长度；不存在公共子序列时返回 `0`。子序列可以不连续，但相对顺序不能改变。

**示例：** `text1 = "abcde"`，`text2 = "ace"`，输出 `3`（对应公共子序列 `"ace"`）。

**解题思路：**
1. 经典二维状态 `dp[i][j]` 表示 `text1` 前 `i` 个字符与 `text2` 前 `j` 个字符的最长公共子序列长度。
2. 若当前字符相等，则 `dp[i][j] = dp[i - 1][j - 1] + 1`；否则取上方或左方的较大值 `max(dp[i - 1][j], dp[i][j - 1])`。
3. 为了把空间压到 O(min(m, n))，确保较短串作为内层列宽，并用变量 `prevDiag` 暂存刚被覆盖前的左上角 `dp[i - 1][j - 1]`。

### C++ 代码
```cpp
class Solution {
public:
    int longestCommonSubsequence(string text1, string text2) {
        if (text1.size() < text2.size()) swap(text1, text2);
        int m = text1.size(), n = text2.size();
        vector<int> dp(n + 1, 0);
        for (int i = 1; i <= m; ++i) {
            int prevDiag = 0;
            for (int j = 1; j <= n; ++j) {
                int up = dp[j];
                if (text1[i - 1] == text2[j - 1]) {
                    dp[j] = prevDiag + 1;
                } else {
                    dp[j] = max(dp[j], dp[j - 1]);
                }
                prevDiag = up;
            }
        }
        return dp[n];
    }
};
```
**C++ 知识点：**
- 更新 `dp[j]` 前先用 `up` 保存旧的 `dp[j]`（即上一行同列），并在本列结束时赋给 `prevDiag` 供下一列 `j + 1` 当作左上角使用。
- 长度补了一列 `0` 哨兵（`dp` 大小 `n + 1`），把空前缀边界自然融入转移方程中。

### Python 代码
```python
class Solution:
    def longestCommonSubsequence(self, text1: str, text2: str) -> int:
        if len(text1) < len(text2):
            text1, text2 = text2, text1
        dp = [0] * (len(text2) + 1)
        for ch1 in text1:
            prev_diag = 0
            for j, ch2 in enumerate(text2, 1):
                up = dp[j]
                if ch1 == ch2:
                    dp[j] = prev_diag + 1
                else:
                    dp[j] = max(dp[j], dp[j - 1])
                prev_diag = up
        return dp[-1]
```
**Python 知识点：**
- `enumerate(text2, 1)` 让字符遍历的下标从 `1` 开始，与一维 `dp` 数组的哨兵下标 `0` 对齐。
- 较短字符串始终放在内层，使额外空间复杂度保持为 O(min(m, n))。

## 编辑距离

**题目描述：** 给定两个字符串 `word1` 和 `word2`，每次操作可以插入、删除或替换一个字符，请计算并返回将 `word1` 转换成 `word2` 所需的最少操作数。

**示例：** `word1 = "horse"`，`word2 = "ros"`，输出 `3`（`horse → rorse → rose → ros`）。

**解题思路：**
1. 定义 `dp[i][j]` 为把 `word1` 前 `i` 个字符变换成 `word2` 前 `j` 个字符的最少操作数。
2. 当 `word1[i - 1] == word2[j - 1]` 时无需操作，`dp[i][j] = dp[i - 1][j - 1]`；否则从删除 `dp[i - 1][j]`、插入 `dp[i][j - 1]`、替换 `dp[i - 1][j - 1]` 三者取最小值加一。
3. 借助编辑距离的对称性令较短串作为内层维，用一维滚动数组加上 `prevDiag` 暂存左上角状态。

### C++ 代码
```cpp
class Solution {
public:
    int minDistance(string word1, string word2) {
        if (word1.size() < word2.size()) swap(word1, word2);
        int m = word1.size(), n = word2.size();
        vector<int> dp(n + 1);
        iota(dp.begin(), dp.end(), 0);
        for (int i = 1; i <= m; ++i) {
            int prevDiag = dp[0];
            dp[0] = i;
            for (int j = 1; j <= n; ++j) {
                int up = dp[j];
                if (word1[i - 1] == word2[j - 1]) {
                    dp[j] = prevDiag;
                } else {
                    dp[j] = 1 + min({up, dp[j - 1], prevDiag});
                }
                prevDiag = up;
            }
        }
        return dp[n];
    }
};
```
**C++ 知识点：**
- `std::iota(dp.begin(), dp.end(), 0)` 快速把第 0 行初始化为 `0, 1, ..., n`（对应空串插入到前缀 `j` 的次数）。
- 每行开始前先保存旧 `dp[0]` 到 `prevDiag`，再把 `dp[0]` 设成 `i`（对应把长度 `i` 的前缀全部删空）。

### Python 代码
```python
class Solution:
    def minDistance(self, word1: str, word2: str) -> int:
        if len(word1) < len(word2):
            word1, word2 = word2, word1
        m, n = len(word1), len(word2)
        dp = list(range(n + 1))
        for i in range(1, m + 1):
            prev_diag = dp[0]
            dp[0] = i
            for j in range(1, n + 1):
                up = dp[j]
                if word1[i - 1] == word2[j - 1]:
                    dp[j] = prev_diag
                else:
                    dp[j] = 1 + min(up, dp[j - 1], prev_diag)
                prev_diag = up
        return dp[n]
```
**Python 知识点：**
- `list(range(n + 1))` 直接构造初值序列；Python 内置 `min(...)` 可直接接收三个参数，不必先装进容器。
- 编辑距离满足对称性（在一方插入等价于另一方删除），因此交换较短串作为内层不改变结果。

## 只出现一次的数字

**题目描述：** 给定非空整数数组 `nums`，除了某个元素只出现一次外，其余每个元素都恰好出现两次。请找出那个只出现一次的元素，要求时间复杂度 O(n) 且只使用 O(1) 额外空间。

**示例：** `nums = [4, 1, 2, 1, 2]`，输出 `4`。

**解题思路：**
1. 利用按位异或的性质：任何数与自身异或结果为 `0`（`x ^ x = 0`），与 `0` 异或仍为自身（`x ^ 0 = x`）。
2. 异或运算满足交换律和结合律，顺序不影响最终结果。
3. 把数组中所有元素依次异或起来，成对数字相互抵消，最后留下的就是唯一只出现一次的数。

### C++ 代码
```cpp
class Solution {
public:
    int singleNumber(vector<int>& nums) {
        int ans = 0;
        for (int x : nums) ans ^= x;
        return ans;
    }
};
```
**C++ 知识点：**
- 按位异或逐比特独立运算，不会产生加法累加时的进位与整数溢出风险。
- 初值设为 `0` 作为异或单位元，即使唯一元素是 `0` 也能准确保留。

### Python 代码
```python
class Solution:
    def singleNumber(self, nums: list[int]) -> int:
        ans = 0
        for x in nums:
            ans ^= x
        return ans
```
**Python 知识点：**
- Python 整数使用补码概念无限位宽进行按位异或，正负数混合成对同样能够完全抵消。
- 也可借助 `functools.reduce(operator.xor, nums)` 写在一行，循环写法在可读性和常数开销上更直白。

## 多数元素

**题目描述：** 给定长度为 `n` 的非空整数数组 `nums`，其中必存在一个出现次数严格大于 `⌊n / 2⌋` 的多数元素。请以 O(n) 时间和 O(1) 空间找出并返回该元素。

**示例：** `nums = [2, 2, 1, 1, 1, 2, 2]`，输出 `2`。

**解题思路：**
1. 使用 Boyer-Moore 投票算法：维护候选众数 `candidate` 与净票数 `count`。
2. 遍历每个元素时，若 `count == 0` 就把当前元素设为新的候选；若当前元素等于候选则 `count` 加一，否则减一。
3. 因为多数元素的频次超过一半，每当一个非众数与一个众数相互抵消后，剩余元素中多数元素依然过半，最终留下的必然是它。

### C++ 代码
```cpp
class Solution {
public:
    int majorityElement(vector<int>& nums) {
        int candidate = 0, count = 0;
        for (int x : nums) {
            if (count == 0) candidate = x;
            count += (x == candidate) ? 1 : -1;
        }
        return candidate;
    }
};
```
**C++ 知识点：**
- 该算法依赖题目保证“多数元素一定存在”；若题目不作此保证，最后还需额外遍历一遍数组验证 `candidate` 出现次数是否确实过半。
- 只维护两个整型局部状态，不需要排序或哈希表，额外空间严格为 O(1)。

### Python 代码
```python
class Solution:
    def majorityElement(self, nums: list[int]) -> int:
        candidate = 0
        count = 0
        for x in nums:
            if count == 0:
                candidate = x
            count += 1 if x == candidate else -1
        return candidate
```
**Python 知识点：**
- 条件表达式 `1 if x == candidate else -1` 在更新票数前已经完成候选人切换，保证新候选人首票记为 `+1`。
- 相比 `collections.Counter` 需要 O(n) 额外空间，投票法在一次遍历内以 O(1) 空间得出结果。

## 颜色分类

**题目描述：** 给定只包含 `0`、`1`、`2` 三种整数的数组 `nums`（分别代表红、白、蓝），请原地将数组排序，使相同颜色相邻并按红、白、蓝顺序排列。不能调用库排序函数。

**示例：** `nums = [2, 0, 2, 1, 1, 0]`，原地修改为 `[0, 0, 1, 1, 2, 2]`。

**解题思路：**
1. 用荷兰国旗三指针在单趟遍历中划分出三段区间：`[0, p0)` 全为 `0`，`[p0, cur)` 全为 `1`，`(p2, n - 1]` 全为 `2`。
2. 遇到 `0` 时与 `p0` 位置交换，并同时右移 `p0` 和 `cur`（因为从 `p0` 换过来的只能是已经检查过的 `1` 或自身）。
3. 遇到 `2` 时与 `p2` 位置交换并只左移 `p2`，`cur` 停在原地继续检查刚换过来的元素；遇到 `1` 直接右移 `cur`。

### C++ 代码
```cpp
class Solution {
public:
    void sortColors(vector<int>& nums) {
        int p0 = 0, cur = 0, p2 = static_cast<int>(nums.size()) - 1;
        while (cur <= p2) {
            if (nums[cur] == 0) {
                swap(nums[p0++], nums[cur++]);
            } else if (nums[cur] == 2) {
                swap(nums[cur], nums[p2--]);
            } else {
                ++cur;
            }
        }
    }
};
```
**C++ 知识点：**
- 循环条件写成 `cur <= p2` 而非 `cur < p2`，因为 `cur == p2` 时该位置元素尚未归类（如可能是 `0`）。
- 交换 `nums[cur]` 和 `nums[p2]` 后不递增 `cur`，避免漏检从右端换来的值。

### Python 代码
```python
class Solution:
    def sortColors(self, nums: list[int]) -> None:
        p0, cur, p2 = 0, 0, len(nums) - 1
        while cur <= p2:
            if nums[cur] == 0:
                nums[p0], nums[cur] = nums[cur], nums[p0]
                p0 += 1
                cur += 1
            elif nums[cur] == 2:
                nums[cur], nums[p2] = nums[p2], nums[cur]
                p2 -= 1
            else:
                cur += 1
```
**Python 知识点：**
- 原地修改列表元素并返回 `None`，对应题目禁止另建数组和调用内置排序的要求。
- 即使 `p0 == cur` 发生在自身位置，`nums[p0], nums[cur] = nums[cur], nums[p0]` 也是合法且幂等的。

## 下一个排列

**题目描述：** 给定整数数组 `nums`，请原地将它重排为字典序上的下一个更大排列。如果当前已经是最大排列，则重排为最小排列（即整体升序），只能使用常数额外空间。

**示例：** `nums = [1, 2, 3]` 原地变为 `[1, 3, 2]`；`nums = [3, 2, 1]` 变为 `[1, 2, 3]`。

**解题思路：**
1. 从右向左找第一个满足 `nums[i] < nums[i + 1]` 的拐点 `i`；此时 `i` 右侧的子数组一定是降序的。
2. 若找到这样的 `i`，再从右向左找到第一个严格大于 `nums[i]` 的元素 `nums[j]` 并交换二者（交换后右侧依然保持降序）。
3. 将 `i + 1` 到末尾区间原地反转成升序，使其构成最小增量；若未找到 `i`（原数组整体降序），直接反转整个数组。

### C++ 代码
```cpp
class Solution {
public:
    void nextPermutation(vector<int>& nums) {
        int n = nums.size();
        int i = n - 2;
        while (i >= 0 && nums[i] >= nums[i + 1]) --i;
        if (i >= 0) {
            int j = n - 1;
            while (nums[j] <= nums[i]) --j;
            swap(nums[i], nums[j]);
        }
        reverse(nums.begin() + i + 1, nums.end());
    }
};
```
**C++ 知识点：**
- 找拐点和找更大值时比较都带上等号（`>=` 和 `<=`），确保跳过相等元素，从而真正让排列字典序严格增大。
- 当整个数组降序时 `i` 会减到 `-1`，此时 `nums.begin() + (-1) + 1` 正好等于 `nums.begin()`，一步反转即回到最小排列。

### Python 代码
```python
class Solution:
    def nextPermutation(self, nums: list[int]) -> None:
        n = len(nums)
        i = n - 2
        while i >= 0 and nums[i] >= nums[i + 1]:
            i -= 1
        if i >= 0:
            j = n - 1
            while nums[j] <= nums[i]:
                j -= 1
            nums[i], nums[j] = nums[j], nums[i]
        l, r = i + 1, n - 1
        while l < r:
            nums[l], nums[r] = nums[r], nums[l]
            l += 1
            r -= 1
```
**Python 知识点：**
- 后半段反转用双指针原地交换而不是切片赋值 `nums[i + 1:] = reversed(...)`，从而不分配临时反转列表，严格满足 O(1) 额外空间。
- 对 `n == 1` 的输入，`i = -1` 跳过前两步，双指针 `l = 0, r = 0` 不进入循环，保持数组不变。

## 寻找重复数

**题目描述：** 给定包含 `n + 1` 个整数的数组 `nums`，其中每个数字都在 `1` 到 `n` 之间，因此至少存在一个重复整数（题目保证只有一个重复数字，但它可能重复多次）。在不修改数组且只使用 O(1) 额外空间的前提下找出该重复数。

**示例：** `nums = [1, 3, 4, 2, 2]`，输出 `2`。

**解题思路：**
1. 把每个下标 `i` 看作指向下标 `nums[i]` 的有向边：由于所有值落在 `[1, n]`，下标 `0` 只有出度没有入度，而重复值会对应多条边指向同一个节点，因此从 `0` 出发必然进入一个环，环入口就是重复数字。
2. 用 Floyd 判圈算法：慢指针每次走一步 `slow = nums[slow]`，快指针每次走两步 `fast = nums[nums[fast]]`，直到两指针首次相遇。
3. 把慢指针放回起点 `0`，两指针改以相同步长每次走一步，再次相遇的位置即为环入口（重复数字）。

### C++ 代码
```cpp
class Solution {
public:
    int findDuplicate(vector<int>& nums) {
        int slow = 0, fast = 0;
        do {
            slow = nums[slow];
            fast = nums[nums[fast]];
        } while (slow != fast);
        slow = 0;
        while (slow != fast) {
            slow = nums[slow];
            fast = nums[fast];
        }
        return slow;
    }
};
```
**C++ 知识点：**
- 第一阶段必须使用 `do ... while` 先走一步再判断，因为 `slow` 和 `fast` 最初都停在起点 `0`。
- 数组元素与下标等价于隐式链表指针，全程只读访问 `nums`，既不修改原数组也没有任何额外存储。

### Python 代码
```python
class Solution:
    def findDuplicate(self, nums: list[int]) -> int:
        slow = fast = 0
        while True:
            slow = nums[slow]
            fast = nums[nums[fast]]
            if slow == fast:
                break
        slow = 0
        while slow != fast:
            slow = nums[slow]
            fast = nums[fast]
        return slow
```
**Python 知识点：**
- Python 没有 `do ... while` 语法，用 `while True` 配合先走后 `break` 实现等价的第一阶段相遇检测。
- 下标 `0` 永不在环上（因为值域从 `1` 开始），保证了环入口唯一对应数组中重复出现的值。
