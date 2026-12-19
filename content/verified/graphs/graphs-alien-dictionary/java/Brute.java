import java.io.*;
import java.util.*;

public class Brute {
    
    static int[] ints(String s) {
        s = s.trim();
        if (s.isEmpty()) return new int[0];
        String[] p = s.split(",");
        int[] a = new int[p.length];
        for (int i = 0; i < p.length; i++) a[i] = Integer.parseInt(p[i].trim());
        return a;
    }

    static String format(int[] v) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < v.length; i++) { if (i > 0) sb.append(','); sb.append(v[i]); }
        return sb.toString();
    }

    static int[][] matrix(String s) {
        String[] rows = s.split("\\|", -1);
        int[][] m = new int[rows.length][];
        for (int r = 0; r < rows.length; r++) m[r] = ints(rows[r]);
        return m;
    }

    static String matrixText(int[][] m) {
        StringBuilder sb = new StringBuilder();
        for (int r = 0; r < m.length; r++) {
            if (r > 0) sb.append('|');
            sb.append(format(m[r]));
        }
        return sb.toString();
    }

    static String groupsText(List<List<String>> groups) {
        StringBuilder sb = new StringBuilder();
        for (int g = 0; g < groups.size(); g++) {
            if (g > 0) sb.append('|');
            sb.append(String.join(",", groups.get(g)));
        }
        return sb.toString();
    }

    static String nodeVal(ListNode n) { return n == null ? "-1" : String.valueOf(n.val); }

    static TreeNode buildTree(String s) {
        if (s.isEmpty()) return null;
        String[] t = s.split(",", -1);
        if (t[0].equals("n")) return null;
        TreeNode root = new TreeNode(Integer.parseInt(t[0]));
        ArrayDeque<TreeNode> q = new ArrayDeque<>();
        q.add(root);
        int i = 1;
        while (!q.isEmpty() && i < t.length) {
            TreeNode node = q.poll();
            String v = t[i++];
            if (!v.equals("n")) { node.left = new TreeNode(Integer.parseInt(v)); q.add(node.left); }
            if (i < t.length) {
                v = t[i++];
                if (!v.equals("n")) { node.right = new TreeNode(Integer.parseInt(v)); q.add(node.right); }
            }
        }
        return root;
    }

    static String treeText(TreeNode root) {
        if (root == null) return "";
        List<String> out = new ArrayList<>();
        LinkedList<TreeNode> q = new LinkedList<>();
        q.add(root);
        while (!q.isEmpty()) {
            TreeNode node = q.poll();
            if (node == null) { out.add("n"); continue; }
            out.add(String.valueOf(node.val));
            q.add(node.left);
            q.add(node.right);
        }
        while (!out.isEmpty() && out.get(out.size() - 1).equals("n")) out.remove(out.size() - 1);
        return String.join(",", out);
    }

    static ListNode chain(int[] vals, List<ListNode> nodes) {
        ListNode head = null, tail = null;
        for (int v : vals) {
            ListNode node = new ListNode(v);
            nodes.add(node);
            if (head == null) head = node; else tail.next = node;
            tail = node;
        }
        return head;
    }

    static ListNode buildList(String s) {
        return chain(ints(s), new ArrayList<>());
    }

    static String listText(ListNode h) {
        List<String> out = new ArrayList<>();
        for (ListNode n = h; n != null; n = n.next) out.add(String.valueOf(n.val));
        return String.join(",", out);
    }

    static ListNode cycleList(String s) {
        String[] parts = s.split("\\|", -1);
        List<ListNode> nodes = new ArrayList<>();
        ListNode head = chain(ints(parts[0]), nodes);
        int pos = Integer.parseInt(parts[1].trim());
        if (pos >= 0 && !nodes.isEmpty()) nodes.get(nodes.size() - 1).next = nodes.get(pos);
        return head;
    }

    static ListNode[] sharedLists(String s) {
        String[] parts = s.split("\\|", -1);
        List<ListNode> cn = new ArrayList<>();
        ListNode c = chain(ints(parts[2]), cn);
        List<ListNode> an = new ArrayList<>();
        ListNode a = chain(ints(parts[0]), an);
        List<ListNode> bn = new ArrayList<>();
        ListNode b = chain(ints(parts[1]), bn);
        if (an.isEmpty()) a = c; else an.get(an.size() - 1).next = c;
        if (bn.isEmpty()) b = c; else bn.get(bn.size() - 1).next = c;
        return new ListNode[]{a, b};
    }

    static int[][] intPair(String s) {
        String[] p = s.split("\\|", -1);
        return new int[][]{ints(p[0]), ints(p[1])};
    }

    static ListNode[] listArray(String s) {
        String[] p = s.split("\\|", -1);
        ListNode[] out = new ListNode[p.length];
        for (int i = 0; i < p.length; i++) out[i] = buildList(p[i]);
        return out;
    }

    static RandomNode buildRand(String s) {
        String[] parts = s.split("\\|", -1);
        int[] vals = ints(parts[0]);
        int[] rands = ints(parts[1]);
        List<RandomNode> nodes = new ArrayList<>();
        RandomNode head = null, tail = null;
        for (int v : vals) {
            RandomNode node = new RandomNode(v);
            nodes.add(node);
            if (head == null) head = node; else tail.next = node;
            tail = node;
        }
        for (int i = 0; i < nodes.size(); i++) nodes.get(i).random = rands[i] >= 0 ? nodes.get(rands[i]) : null;
        return head;
    }

    static String randText(RandomNode h) {
        List<RandomNode> nodes = new ArrayList<>();
        for (RandomNode n = h; n != null; n = n.next) nodes.add(n);
        Map<RandomNode, Integer> index = new IdentityHashMap<>();
        for (int i = 0; i < nodes.size(); i++) index.put(nodes.get(i), i);
        List<String> vals = new ArrayList<>(), rands = new ArrayList<>();
        for (RandomNode n : nodes) {
            vals.add(String.valueOf(n.val));
            rands.add(String.valueOf(n.random == null ? -1 : index.get(n.random)));
        }
        return String.join(",", vals) + "|" + String.join(",", rands);
    }

    static boolean valid(String order, String[] words) {
        int[] pos = new int[128];
        for (int i = 0; i < order.length(); i++) pos[order.charAt(i)] = i;
        for (int k = 0; k + 1 < words.length; k++) {
            String a = words[k], b = words[k + 1];
            int i = 0;
            while (i < a.length() && i < b.length() && a.charAt(i) == b.charAt(i)) i++;
            if (i == a.length() || i == b.length()) {
                if (a.length() > b.length()) return false;
                continue;
            }
            if (pos[a.charAt(i)] > pos[b.charAt(i)]) return false;
        }
        return true;
    }

    static String search(char[] ls, boolean[] used, StringBuilder cur, String[] words) {
        if (cur.length() == ls.length) return valid(cur.toString(), words) ? cur.toString() : null;
        for (int i = 0; i < ls.length; i++) {
            if (used[i]) continue;
            used[i] = true;
            cur.append(ls[i]);
            String r = search(ls, used, cur, words);
            cur.setLength(cur.length() - 1);
            used[i] = false;
            if (r != null) return r;
        }
        return null;
    }

    static String solve(String[] words) {
        TreeSet<Character> set = new TreeSet<>();
        for (String w : words) for (char c : w.toCharArray()) set.add(c);
        char[] ls = new char[set.size()];
        int i = 0;
        for (char c : set) ls[i++] = c;
        String r = search(ls, new boolean[ls.length], new StringBuilder(), words);
        return r == null ? "" : r;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] f = line.split(";", -1);
            
            out.append(solve(f[0].split("\\|"))).append('\n');
        }
        System.out.print(out);
    }
}

class TreeNode {
    int val;
    TreeNode left, right;
    TreeNode(int v) { val = v; }
    TreeNode(int v, TreeNode l, TreeNode r) { val = v; left = l; right = r; }
}

class ListNode {
    int val;
    ListNode next;
    ListNode(int v) { val = v; }
    ListNode(int v, ListNode n) { val = v; next = n; }
}

class RandomNode {
    int val;
    RandomNode next, random;
    RandomNode(int v) { val = v; }
}
