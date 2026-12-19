import java.io.*;
import java.util.*;

public class Optimal {
    static class Node {
        Node[] next = new Node[26];
        boolean end;
    }

    static class WordDictionary {
        Node root = new Node();

        void addWord(String w) {
            Node cur = root;
            for (char ch : w.toCharArray()) {
                int i = ch - 'a';
                if (cur.next[i] == null) cur.next[i] = new Node();
                cur = cur.next[i];
            }
            cur.end = true;
        }

        boolean search(String p) { return dfs(root, p, 0); }

        boolean dfs(Node n, String p, int i) {
            if (i == p.length()) return n.end;
            char ch = p.charAt(i);
            if (ch == '.') {
                for (Node c : n.next) if (c != null && dfs(c, p, i + 1)) return true;
                return false;
            }
            Node c = n.next[ch - 'a'];
            return c != null && dfs(c, p, i + 1);
        }
    }
    

    static String format(int[] v) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < v.length; i++) { if (i > 0) sb.append(','); sb.append(v[i]); }
        return sb.toString();
    }

    static int[] ints(String s) {
        s = s.trim();
        if (s.isEmpty()) return new int[0];
        String[] p = s.split(",");
        int[] a = new int[p.length];
        for (int i = 0; i < p.length; i++) a[i] = Integer.parseInt(p[i].trim());
        return a;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] els = line.split("\\|", -1);
            String[] c = els[0].split(" ");
            WordDictionary obj = new WordDictionary();
            List<String> res = new ArrayList<>();
            for (int k = 1; k < els.length; k++) {
                String[] t = els[k].split(" ");
                switch (t[0]) {
                case "addWord": { obj.addWord(t[1]); res.add("null"); break; }
                case "search": { res.add(String.valueOf(obj.search(t[1]))); break; }
                default: res.add("?");
                }
            }
            out.append(String.join("|", res)).append('\n');
        }
        System.out.print(out);
    }
}
