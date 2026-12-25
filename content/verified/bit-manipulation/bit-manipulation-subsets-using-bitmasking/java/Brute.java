import java.io.*;
import java.util.*;

public class Brute {
    static void dfs(int[] nums, int i, List<Integer> cur, List<int[]> res) {
        if (i == nums.length) {
            int[] arr = new int[cur.size()];
            for (int k = 0; k < cur.size(); k++) arr[k] = cur.get(k);
            res.add(arr);
            return;
        }
        dfs(nums, i + 1, cur, res);
        cur.add(nums[i]);
        dfs(nums, i + 1, cur, res);
        cur.remove(cur.size() - 1);
    }
    static int[][] solve(int[] nums) {
        List<int[]> res = new ArrayList<>();
        dfs(nums, 0, new ArrayList<>(), res);
        return res.toArray(new int[0][]);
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
        for (int i = 0; i < m.length; i++) {
            if (i > 0) sb.append('|');
            sb.append(format(m[i]));
        }
        return sb.toString();
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] f = line.split(";", -1);
            out.append(formatMatrix(solve(ints(f[0])))).append('\n');
        }
        System.out.print(out);
    }
}
