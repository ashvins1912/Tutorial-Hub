import java.io.*;
import java.util.*;

public class Optimal {
    static class TreeNode {
        int val; TreeNode left, right;
        TreeNode(int v) { val = v; }
    }
    static TreeNode buildTree(String s) {
        s = s.trim();
        if (s.isEmpty()) return null;
        String[] p = s.split(",");
        if (p[0].equals("n")) return null;
        TreeNode root = new TreeNode(Integer.parseInt(p[0]));
        Queue<TreeNode> q = new ArrayDeque<>();
        q.offer(root);
        int i = 1;
        while (!q.isEmpty() && i < p.length) {
            TreeNode cur = q.poll();
            if (!p[i].equals("n")) { cur.left = new TreeNode(Integer.parseInt(p[i])); q.offer(cur.left); }
            i++;
            if (i < p.length) {
                if (!p[i].equals("n")) { cur.right = new TreeNode(Integer.parseInt(p[i])); q.offer(cur.right); }
                i++;
            }
        }
        return root;
    }
    static void inorder(TreeNode node, List<Integer> vals) {
        if (node == null) return;
        inorder(node.left, vals);
        vals.add(node.val);
        inorder(node.right, vals);
    }
    static boolean solve(TreeNode root, int k) {
        List<Integer> vals = new ArrayList<>();
        inorder(root, vals);
        int l = 0, r = vals.size() - 1;
        while (l < r) {
            int s = vals.get(l) + vals.get(r);
            if (s == k) return true;
            if (s < k) l++; else r--;
        }
        return false;
    }
    static int[] ints(String s) {
        s = s.trim();
        if (s.isEmpty()) return new int[0];
        String[] p = s.split(",");
        int[] a = new int[p.length];
        for (int i = 0; i < p.length; i++) a[i] = Integer.parseInt(p[i].trim());
        return a;
    }
    static int[][] matrix(String s) {
        s = s.trim();
        if (s.isEmpty()) return new int[0][0];
        String[] rows = s.split("\\|", -1);
        int[][] m = new int[rows.length][];
        for (int i = 0; i < rows.length; i++) m[i] = ints(rows[i]);
        return m;
    }
    static String format(int[] v) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < v.length; i++) { if (i > 0) sb.append(','); sb.append(v[i]); }
        return sb.toString();
    }
    static String formatMatrix(int[][] m) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < m.length; i++) { if (i > 0) sb.append('|'); sb.append(format(m[i])); }
        return sb.toString();
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] f = line.split(";", -1);
            out.append(String.valueOf(solve(buildTree(f[0]), Integer.parseInt(f[1].trim())))).append('\n');
        }
        System.out.print(out);
    }
}
