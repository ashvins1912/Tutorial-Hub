import java.io.*;
import java.util.*;

public class Brute {
    static void dfs(String s, Set<String> words, int i, List<String> path, List<String> res) {
        if (i == s.length()) { res.add(String.join(" ", path)); return; }
        for (int j = i + 1; j <= s.length(); j++) {
            String w = s.substring(i, j);
            if (words.contains(w)) {
                path.add(w);
                dfs(s, words, j, path, res);
                path.remove(path.size() - 1);
            }
        }
    }
    static String solve(String s, String[] dict) {
        Set<String> words = new HashSet<>(Arrays.asList(dict));
        List<String> res = new ArrayList<>();
        dfs(s, words, 0, new ArrayList<>(), res);
        Collections.sort(res);
        return String.join("|", res);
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
            out.append(solve(f[0], f[1].isEmpty() ? new String[0] : f[1].split("\\|"))).append('\n');
        }
        System.out.print(out);
    }
}
